// Cópia do banco no IndexedDB do navegador, para o quadro continuar lá na próxima visita. Só neste
// navegador: nada é enviado.
const STORE_DATABASE = 'pinny-web';
const STORE_NAME = 'files';
const FILE_KEY = 'pinny.db';

function openStore(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(STORE_DATABASE, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE_NAME);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function withStore<T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const database = await openStore();
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, mode);
      const request = action(transaction.objectStore(STORE_NAME));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    database.close();
  }
}

export async function loadDatabaseFile(): Promise<Uint8Array | null> {
  const file: unknown = await withStore('readonly', (store) => store.get(FILE_KEY));
  return file instanceof Uint8Array ? file : null;
}

export async function saveDatabaseFile(file: Uint8Array): Promise<void> {
  await withStore('readwrite', (store) => store.put(file, FILE_KEY));
}
