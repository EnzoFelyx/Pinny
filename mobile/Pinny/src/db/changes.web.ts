import { DATA_CHANGE_SETTLE_MS } from '@/constants/limits';
import { onWebDatabaseChange } from '@/web/database/webDatabase';

// O mesmo de changes.ts, ouvindo o banco da web: uma leva de mudanças vira um aviso só.
export function subscribeToDataChanges(listener: () => void): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const unsubscribe = onWebDatabaseChange(() => {
    clearTimeout(timer);
    timer = setTimeout(listener, DATA_CHANGE_SETTLE_MS);
  });
  return () => {
    clearTimeout(timer);
    unsubscribe();
  };
}
