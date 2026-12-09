import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';

import { DATA_SYNC_DELAY_MS } from '@/constants/limits';
import { subscribeToDataChanges } from '@/db/changes';

// Roda uma sincronização com o banco (lembretes, calendário do iPhone): ao montar, ao voltar do
// segundo plano e a cada mudança no banco, juntando mudanças seguidas (DATA_SYNC_DELAY_MS). Uma
// por vez: o que mudar durante uma roda logo depois dela. Os erros vão para o console com
// errorMessage; a próxima mudança tenta de novo.
export function useDataSync(task: () => Promise<unknown>, errorMessage: string): void {
  // A tarefa mais recente, sem reiniciar os ouvintes a cada render.
  const taskRef = useRef(task);
  useEffect(() => {
    taskRef.current = task;
  }, [task]);

  useEffect(() => {
    let isRunning = false;
    let isPending = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const run = async () => {
      if (isRunning) {
        isPending = true;
        return;
      }
      isRunning = true;
      try {
        await taskRef.current();
      } catch (error: unknown) {
        console.warn(errorMessage, error);
      } finally {
        isRunning = false;
        if (isPending) {
          isPending = false;
          void run();
        }
      }
    };
    const runSoon = () => {
      if (timer !== null) clearTimeout(timer);
      timer = setTimeout(() => void run(), DATA_SYNC_DELAY_MS);
    };

    void run();
    const unsubscribe = subscribeToDataChanges(runSoon);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void run();
    });
    return () => {
      if (timer !== null) clearTimeout(timer);
      unsubscribe();
      subscription.remove();
    };
  }, [errorMessage]);
}
