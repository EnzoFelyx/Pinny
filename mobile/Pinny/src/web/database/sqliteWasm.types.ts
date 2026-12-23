export type Pointer = number;
type SqliteFunction = (...args: number[]) => number;

export type SqlValue = string | number | Uint8Array | null;

// O que o app usa do SQLite compilado para WebAssembly (Emscripten). Os nomes são os da API em C.
export interface SqliteWasmModule {
  // Trocada pelo Emscripten quando a memória cresce: ler sempre do módulo, nunca guardar.
  HEAPU8: Uint8Array;
  getValue(pointer: Pointer, type: '*'): number;
  UTF8ToString(pointer: Pointer): string;
  _sqlite3_malloc: SqliteFunction;
  _sqlite3_free(pointer: Pointer): void;
  _getSqliteFree(): Pointer;
  _sqlite3_open_v2: SqliteFunction;
  _sqlite3_errmsg: SqliteFunction;
  _sqlite3_prepare_v2: SqliteFunction;
  _sqlite3_step: SqliteFunction;
  _sqlite3_finalize: SqliteFunction;
  _sqlite3_changes: SqliteFunction;
  _sqlite3_total_changes: SqliteFunction;
  _sqlite3_bind_null: SqliteFunction;
  _sqlite3_bind_int: SqliteFunction;
  _sqlite3_bind_double: SqliteFunction;
  _sqlite3_bind_text: SqliteFunction;
  _sqlite3_bind_blob: SqliteFunction;
  _sqlite3_column_count: SqliteFunction;
  _sqlite3_column_type: SqliteFunction;
  _sqlite3_column_double: SqliteFunction;
  _sqlite3_column_text: SqliteFunction;
  _sqlite3_column_blob: SqliteFunction;
  _sqlite3_column_bytes: SqliteFunction;
  _sqlite3_column_name: SqliteFunction;
  _sqlite3_serialize: SqliteFunction;
  _sqlite3_deserialize: SqliteFunction;
}
