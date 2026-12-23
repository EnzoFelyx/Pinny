import type { ShakeService } from './shakeService';

export type { ShakeService };

// Sem chacoalhar na web: o aviso depois de cada ação traz o botão "Desfazer" (useUndoNotice).
export const shakeService: ShakeService = {
  isAvailable: () => Promise.resolve(false),
  subscribe: () => () => undefined,
};
