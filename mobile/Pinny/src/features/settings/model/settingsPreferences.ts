import type { PreferencesRepository } from './preferencesRepository';

type FlagStore = Pick<PreferencesRepository, 'getFlag' | 'setFlag'>;

// Lembretes e desfazer ao chacoalhar começam ligados. O banco guarda só o "desligado" (chave
// ausente = ligado), por isso as funções abaixo escondem a inversão.

export async function areRemindersEnabled(preferences: FlagStore): Promise<boolean> {
  return !(await preferences.getFlag('remindersDisabled'));
}

export function setRemindersEnabled(preferences: FlagStore, value: boolean): Promise<void> {
  return preferences.setFlag('remindersDisabled', !value);
}

export async function isShakeToUndoEnabled(preferences: FlagStore): Promise<boolean> {
  return !(await preferences.getFlag('shakeToUndoDisabled'));
}

export function setShakeToUndoEnabled(preferences: FlagStore, value: boolean): Promise<void> {
  return preferences.setFlag('shakeToUndoDisabled', !value);
}
