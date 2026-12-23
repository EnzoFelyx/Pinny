import type { Pointer, SqliteWasmModule, SqlValue } from './sqliteWasm.types';

// Códigos da API em C do SQLite (sqlite3.h).
const SQLITE_OK = 0;
const SQLITE_ROW = 100;
const SQLITE_DONE = 101;
const OPEN_READWRITE_CREATE = 0x2 | 0x4;
const DESERIALIZE_FREEONCLOSE_RESIZEABLE = 1 | 2;
const COLUMN_TYPE = { integer: 1, float: 2, text: 3, blob: 4 } as const;

const POINTER_SIZE = 4;
// Dois ponteiros: o comando preparado e onde começa o próximo comando do texto.
const SCRATCH_SIZE = POINTER_SIZE * 2;

interface QueryResult {
  columns: string[];
  rows: SqlValue[][];
  changes: number;
}

// Conexão síncrona com um banco em memória, com as chamadas do expo-sqlite que o Drizzle usa.
export interface WebDatabase {
  execSync(sql: string): void;
  prepareSync(sql: string): WebStatement;
  // Total de linhas mudadas desde a abertura (diz se um comando mudou algo).
  totalChanges(): number;
  // Cópia do banco inteiro, no formato do arquivo do SQLite.
  serialize(): Uint8Array;
}

export interface WebStatement {
  executeSync(params: readonly unknown[]): {
    changes: number;
    lastInsertRowId: number;
    getAllSync(): Record<string, SqlValue>[];
    getFirstSync(): Record<string, SqlValue> | null;
  };
  executeForRawResultSync(params: readonly unknown[]): { getAllSync(): SqlValue[][] };
}

function toSqlValue(value: unknown): SqlValue {
  if (value === null || value === undefined) return null;
  if (typeof value === 'boolean') return value ? 1 : 0;
  if (typeof value === 'string' || typeof value === 'number') return value;
  if (value instanceof Uint8Array) return value;
  throw new TypeError(`Valor sem equivalente no SQLite: ${typeof value}`);
}

export function createWebDatabase(sqlite: SqliteWasmModule, saved: Uint8Array | null): WebDatabase {
  const encoder = new TextEncoder();
  const freeAfterUse = sqlite._getSqliteFree();

  // Copia bytes para a memória do WebAssembly, com um zero no fim (fim de texto em C).
  const copyIn = (bytes: Uint8Array): Pointer => {
    const pointer = sqlite._sqlite3_malloc(bytes.byteLength + 1);
    sqlite.HEAPU8.set(bytes, pointer);
    sqlite.HEAPU8[pointer + bytes.byteLength] = 0;
    return pointer;
  };

  const mainSchema = copyIn(encoder.encode('main'));
  const scratch = sqlite._sqlite3_malloc(SCRATCH_SIZE);
  const memoryName = copyIn(encoder.encode(':memory:'));
  const openCode = sqlite._sqlite3_open_v2(memoryName, scratch, OPEN_READWRITE_CREATE, 0);
  const connection = sqlite.getValue(scratch, '*');
  sqlite._sqlite3_free(memoryName);

  const check = (code: number) => {
    if (code === SQLITE_OK || code === SQLITE_ROW || code === SQLITE_DONE) return;
    throw new Error(sqlite.UTF8ToString(sqlite._sqlite3_errmsg(connection)));
  };
  check(openCode);

  if (saved) {
    const size = saved.byteLength;
    check(
      sqlite._sqlite3_deserialize(
        connection,
        mainSchema,
        copyIn(saved),
        // Tamanho usado e tamanho reservado: 64 bits cada, passados em duas partes de 32.
        size,
        0,
        size,
        0,
        DESERIALIZE_FREEONCLOSE_RESIZEABLE,
      ),
    );
  }

  const bind = (statement: Pointer, position: number, value: SqlValue): number => {
    if (value === null) return sqlite._sqlite3_bind_null(statement, position);
    if (typeof value === 'number') {
      const isInt32 = value === (value | 0);
      return isInt32
        ? sqlite._sqlite3_bind_int(statement, position, value)
        : sqlite._sqlite3_bind_double(statement, position, value);
    }
    const isText = typeof value === 'string';
    const bytes = isText ? encoder.encode(value) : value;
    const bindBytes = isText ? sqlite._sqlite3_bind_text : sqlite._sqlite3_bind_blob;
    // O próprio SQLite libera a cópia (freeAfterUse) quando o comando termina.
    return bindBytes(statement, position, copyIn(bytes), bytes.byteLength, freeAfterUse);
  };

  const readColumn = (statement: Pointer, index: number): SqlValue => {
    switch (sqlite._sqlite3_column_type(statement, index)) {
      // Como double: exato até 2^53, o limite dos números do JavaScript.
      case COLUMN_TYPE.integer:
      case COLUMN_TYPE.float:
        return sqlite._sqlite3_column_double(statement, index);
      case COLUMN_TYPE.text:
        return sqlite.UTF8ToString(sqlite._sqlite3_column_text(statement, index));
      case COLUMN_TYPE.blob: {
        const start = sqlite._sqlite3_column_blob(statement, index);
        return sqlite.HEAPU8.slice(start, start + sqlite._sqlite3_column_bytes(statement, index));
      }
      default:
        return null;
    }
  };

  const readRows = (statement: Pointer, columnCount: number): SqlValue[][] => {
    const rows: SqlValue[][] = [];
    let code = sqlite._sqlite3_step(statement);
    while (code === SQLITE_ROW) {
      rows.push(Array.from({ length: columnCount }, (_, index) => readColumn(statement, index)));
      code = sqlite._sqlite3_step(statement);
    }
    check(code);
    return rows;
  };

  // Prepara, executa e libera cada comando do texto. Devolve o resultado do último.
  const run = (sql: string, params: readonly unknown[]): QueryResult => {
    const bytes = encoder.encode(sql);
    const text = copyIn(bytes);
    const end = text + bytes.byteLength;
    let result: QueryResult = { columns: [], rows: [], changes: 0 };
    try {
      let next = text;
      while (next < end) {
        check(sqlite._sqlite3_prepare_v2(connection, next, -1, scratch, scratch + POINTER_SIZE));
        const statement = sqlite.getValue(scratch, '*');
        next = sqlite.getValue(scratch + POINTER_SIZE, '*');
        // Só espaço ou comentário depois do último comando.
        if (statement === 0) break;
        try {
          params.forEach((value, index) => check(bind(statement, index + 1, toSqlValue(value))));
          const columnCount = sqlite._sqlite3_column_count(statement);
          const columns = Array.from({ length: columnCount }, (_, index) =>
            sqlite.UTF8ToString(sqlite._sqlite3_column_name(statement, index)),
          );
          const rows = readRows(statement, columnCount);
          result = { columns, rows, changes: sqlite._sqlite3_changes(connection) };
        } finally {
          sqlite._sqlite3_finalize(statement);
        }
      }
    } finally {
      sqlite._sqlite3_free(text);
    }
    return result;
  };

  return {
    execSync(sql) {
      run(sql, []);
    },

    prepareSync(sql) {
      return {
        executeSync(params) {
          const { columns, rows, changes } = run(sql, params);
          const objects = rows.map((row) =>
            Object.fromEntries(columns.map((column, index) => [column, row[index] ?? null])),
          );
          return {
            changes,
            // Os ids do app são UUIDs: ninguém lê o número da linha.
            lastInsertRowId: 0,
            getAllSync: () => objects,
            getFirstSync: () => objects[0] ?? null,
          };
        },
        executeForRawResultSync(params) {
          const { rows } = run(sql, params);
          return { getAllSync: () => rows };
        },
      };
    },

    totalChanges() {
      return sqlite._sqlite3_total_changes(connection);
    },

    serialize() {
      const start = sqlite._sqlite3_serialize(connection, mainSchema, scratch, 0);
      // O tamanho tem 64 bits; os 32 de baixo bastam (a memória do WebAssembly é menor que isso).
      const size = sqlite.getValue(scratch, '*');
      if (start === 0) throw new Error('Não foi possível copiar o banco.');
      const copy = sqlite.HEAPU8.slice(start, start + size);
      sqlite._sqlite3_free(start);
      return copy;
    },
  };
}
