import type { AlertButton } from 'react-native';

// Alerta e folha de ações abertos no momento (na web, desenhados pelo DialogHost).
export interface DialogRequest {
  // alert = janela no meio da tela; actionSheet = lista de opções embaixo.
  kind: 'alert' | 'actionSheet';
  title?: string;
  message?: string;
  buttons: readonly AlertButton[];
  onDismiss?: () => void;
}

let current: DialogRequest | null = null;
const listeners = new Set<() => void>();

function set(next: DialogRequest | null) {
  current = next;
  listeners.forEach((listener) => listener());
}

export const dialogStore = {
  get: () => current,
  open: (request: DialogRequest) => set(request),
  close: () => set(null),
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
