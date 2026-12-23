import createWasmModule from 'pinny-wa-sqlite';
import wasmUrl from 'pinny-wa-sqlite.wasm';

import { createWebDatabase, type WebDatabase, type WebStatement } from './createWebDatabase';
import { loadDatabaseFile, saveDatabaseFile } from './databaseStorage';

// O SQLite que já vem dentro do expo-sqlite, usado direto na página. A versão web do expo-sqlite
// roda num worker e, nas chamadas síncronas (as do Drizzle), depende de SharedArrayBuffer, que
// exigiria isolar o site inteiro (COOP/COEP). Aqui o banco fica na memória da página, com uma cópia
// no IndexedDB.

// Espera as mudanças pararem de chegar antes de gravar a cópia.
const SAVE_DELAY_MS = 400;

let opened: WebDatabase | null = null;
let opening: Promise<void> | null = null;
const listeners = new Set<() => void>();
let saveTimer: ReturnType<typeof setTimeout> | undefined;

function requireDatabase(): WebDatabase {
  if (!opened) throw new Error('Banco usado antes de abrir.');
  return opened;
}

function save() {
  clearTimeout(saveTimer);
  saveTimer = undefined;
  // Sem o IndexedDB (ex.: navegação privada), o app continua, só não guarda para a próxima visita.
  saveDatabaseFile(requireDatabase().serialize()).catch((error: unknown) => {
    console.warn('Não foi possível guardar o quadro neste navegador.', error);
  });
}

function notify() {
  listeners.forEach((listener) => listener());
  clearTimeout(saveTimer);
  saveTimer = setTimeout(save, SAVE_DELAY_MS);
}

// Executa e, se alguma linha mudou, avisa quem está ouvindo.
function tracked<T>(action: (database: WebDatabase) => T): T {
  const database = requireDatabase();
  const before = database.totalChanges();
  const result = action(database);
  if (database.totalChanges() !== before) notify();
  return result;
}

async function open(): Promise<void> {
  const [module, saved] = await Promise.all([
    createWasmModule({ locateFile: () => wasmUrl }),
    loadDatabaseFile().catch((error: unknown) => {
      console.warn('Não foi possível ler o quadro guardado neste navegador.', error);
      return null;
    }),
  ]);
  const database = createWebDatabase(module, saved);
  database.execSync('PRAGMA foreign_keys = ON;');
  opened = database;
  // Fechou ou trocou de aba antes do tempo de espera: grava já.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && saveTimer !== undefined) save();
  });
}

export function openWebDatabase(): Promise<void> {
  opening ??= open();
  return opening;
}

export function onWebDatabaseChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// O cliente que o Drizzle recebe. Existe desde o import (os repositórios são criados ali), mas só
// pode ser usado depois do openWebDatabase.
export const webDatabaseClient: Pick<WebDatabase, 'execSync' | 'prepareSync'> = {
  execSync: (sql) => tracked((database) => database.execSync(sql)),
  prepareSync(sql): WebStatement {
    return {
      executeSync: (params) => tracked((database) => database.prepareSync(sql).executeSync(params)),
      executeForRawResultSync: (params) =>
        tracked((database) => database.prepareSync(sql).executeForRawResultSync(params)),
    };
  },
};
