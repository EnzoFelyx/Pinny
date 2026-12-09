// Aviso de uma tela para outra que está aberta embaixo dela (ex.: uma folha avisando o quadro).
// A folha é outra tela, sem acesso ao estado de quem a abriu.
export interface Signal<T> {
  subscribe(listener: (value: T) => void): () => void;
  emit(value: T): void;
}

export function createSignal<T = void>(): Signal<T> {
  const listeners = new Set<(value: T) => void>();
  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    emit(value) {
      listeners.forEach((listener) => listener(value));
    },
  };
}
