import { liveActivityNative } from '@/modules/live-activity';

import type { LiveActivityContent } from './liveActivityPlan';

// A Live Activity na tela bloqueada (ActivityKit, módulo local), atrás de uma interface para os
// testes. Nada sai do celular: não há push nem servidor.
export interface LiveActivityService {
  // false no Android, em iOS antes do 16.2 ou com as Atividades ao Vivo desligadas nos Ajustes.
  isAvailable(): Promise<boolean>;
  // Ids dos cartões das Live Activities que estão rodando.
  listCardIds(): Promise<string[]>;
  start(content: LiveActivityContent): Promise<void>;
  update(content: LiveActivityContent): Promise<void>;
  endAll(): Promise<void>;
}

export const liveActivityService: LiveActivityService = {
  isAvailable: () => liveActivityNative.isAvailableAsync(),
  listCardIds: () => liveActivityNative.listCardIdsAsync(),
  start: (content) => liveActivityNative.startAsync(content),
  update: (content) => liveActivityNative.updateAsync(content),
  endAll: () => liveActivityNative.endAllAsync(),
};
