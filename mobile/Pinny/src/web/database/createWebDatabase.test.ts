import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { createWebDatabase, type WebDatabase } from './createWebDatabase';
import type { SqliteWasmModule } from './sqliteWasm.types';

// O SQLite de verdade, o mesmo que vai para o navegador.
const folder = join(dirname(require.resolve('expo-sqlite/package.json')), 'web/wa-sqlite');

type InstantiateWasm = (
  imports: WebAssembly.Imports,
  onReady: (instance: WebAssembly.Instance) => void,
) => WebAssembly.Exports;

type CreateModule = (options: { instantiateWasm: InstantiateWasm }) => Promise<SqliteWasmModule>;

async function openDatabase(saved: Uint8Array | null = null): Promise<WebDatabase> {
  const createModule = jest.requireActual<CreateModule>(join(folder, 'wa-sqlite.js'));
  const module = await createModule({
    instantiateWasm: (imports, onReady) => {
      const wasm = new WebAssembly.Module(readFileSync(join(folder, 'wa-sqlite.wasm')));
      const instance = new WebAssembly.Instance(wasm, imports);
      onReady(instance);
      return instance.exports;
    },
  });
  return createWebDatabase(module, saved);
}

const insertCard = (database: WebDatabase, title: string) =>
  database.prepareSync('INSERT INTO cards (title) VALUES (?)').executeSync([title]);

const titles = (database: WebDatabase) =>
  database
    .prepareSync('SELECT title FROM cards ORDER BY id')
    .executeForRawResultSync([])
    .getAllSync()
    .flat();

async function openWithCards(): Promise<WebDatabase> {
  const database = await openDatabase();
  database.execSync('CREATE TABLE cards (id INTEGER PRIMARY KEY, title TEXT, due REAL);');
  return database;
}

describe('createWebDatabase', () => {
  it('grava e lê textos com acento, números e vazios', async () => {
    const database = await openWithCards();
    const result = database
      .prepareSync('INSERT INTO cards (title, due) VALUES (?, ?)')
      .executeSync(['Ligar pro João ✨', 1_790_000_000_000]);

    expect(result.changes).toBe(1);
    insertCard(database, 'Sem prazo');
    expect(
      database.prepareSync('SELECT title, due FROM cards ORDER BY id').executeSync([]).getAllSync(),
    ).toEqual([
      { title: 'Ligar pro João ✨', due: 1_790_000_000_000 },
      { title: 'Sem prazo', due: null },
    ]);
  });

  it('conta as linhas mudadas, para avisar as telas só quando algo muda', async () => {
    const database = await openWithCards();
    insertCard(database, 'Um');
    const before = database.totalChanges();
    titles(database);
    expect(database.totalChanges()).toBe(before);
    insertCard(database, 'Dois');
    expect(database.totalChanges()).toBe(before + 1);
  });

  it('avisa quando o SQL está errado', async () => {
    const database = await openDatabase();
    expect(() => database.execSync('SELECT * FROM nada;')).toThrow(/no such table/);
  });

  // O banco reaberto precisa poder crescer: já falhou com o tamanho passado do jeito errado.
  it('reabre a cópia guardada e continua gravando nela', async () => {
    const database = await openWithCards();
    insertCard(database, 'Guardado');

    const reopened = await openDatabase(database.serialize());
    expect(titles(reopened)).toEqual(['Guardado']);

    const longTitle = 'x'.repeat(20_000);
    for (let index = 0; index < 100; index += 1) insertCard(reopened, longTitle);
    const again = await openDatabase(reopened.serialize());
    expect(titles(again)).toHaveLength(101);
  });
});
