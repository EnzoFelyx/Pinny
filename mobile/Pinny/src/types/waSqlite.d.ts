// SQLite em WebAssembly que vem dentro do expo-sqlite (nomes ligados no metro.config.js, só na web).
declare module 'pinny-wa-sqlite' {
  import type { SqliteWasmModule } from '@/web/database/sqliteWasm.types';
  const createModule: (options: { locateFile: () => string }) => Promise<SqliteWasmModule>;
  export default createModule;
}

declare module 'pinny-wa-sqlite.wasm' {
  const url: string;
  export default url;
}
