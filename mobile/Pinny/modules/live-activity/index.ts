import { requireOptionalNativeModule } from 'expo';

// O que a Live Activity mostra (o mesmo formato de PinnyActivityAttributes.swift). Os textos já
// chegam prontos em pt-BR: o Swift não tem texto próprio.
export interface LiveActivityPayload {
  cardId: string;
  appName: string;
  title: string;
  // "Hoje, 10:00 · Em andamento".
  subtitle: string;
  // Prazo em milissegundos desde 1970 (o contador "Faltam ..." é do SwiftUI, sem o app atualizar).
  dueAtMs: number;
  checklistDone: number;
  checklistTotal: number;
  // "2 de 3" (vazio quando o cartão não tem checklist).
  checklistLabel: string;
  // "Faltam" (antes do contador) e "Atrasado" (depois do prazo).
  remainingLabel: string;
  overdueLabel: string;
}

interface LiveActivityNativeModule {
  isAvailableAsync(): Promise<boolean>;
  listCardIdsAsync(): Promise<string[]>;
  startAsync(payload: LiveActivityPayload): Promise<void>;
  updateAsync(payload: LiveActivityPayload): Promise<void>;
  endAllAsync(): Promise<void>;
}

const nativeModule = requireOptionalNativeModule<LiveActivityNativeModule>('LiveActivity');

// Live Activity só existe no iOS 16.2+. Onde não há (Android, build sem o módulo), tudo vira
// "indisponível" e nada acontece.
export const liveActivityNative = {
  isAvailableAsync: (): Promise<boolean> =>
    nativeModule?.isAvailableAsync() ?? Promise.resolve(false),
  listCardIdsAsync: (): Promise<string[]> =>
    nativeModule?.listCardIdsAsync() ?? Promise.resolve([]),
  startAsync: (payload: LiveActivityPayload): Promise<void> =>
    nativeModule?.startAsync(payload) ?? Promise.resolve(),
  updateAsync: (payload: LiveActivityPayload): Promise<void> =>
    nativeModule?.updateAsync(payload) ?? Promise.resolve(),
  endAllAsync: (): Promise<void> => nativeModule?.endAllAsync() ?? Promise.resolve(),
};
