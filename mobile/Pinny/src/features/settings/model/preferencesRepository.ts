import { eq } from 'drizzle-orm';

import { type Database, db } from '@/db/client';
import { preferences } from '@/db/schema';

// Chaves conhecidas: nada de string solta pelo app.
// calendarSync: sincronização com o calendário do iPhone ligada; calendarId: o calendário
// "Pinny" criado pelo app; phoneEvents: "Mostrar eventos do celular" ligado; phoneCalendarIds: os
// calendários do iPhone escolhidos (JSON; sem ele, os sugeridos); userName: nome ou apelido da
// saudação (só no aparelho); remindersDisabled e shakeToUndoDisabled: o usuário desligou os
// lembretes ou o desfazer ao chacoalhar em Ajustes (guardados "ao contrário" porque ambos
// começam ligados e uma chave ausente vale "falso").
export type PreferenceKey =
  | 'shakeHintSeen'
  | 'calendarSync'
  | 'calendarId'
  | 'phoneEvents'
  | 'phoneCalendarIds'
  | 'userName'
  | 'remindersDisabled'
  | 'shakeToUndoDisabled';

export interface PreferencesRepository {
  getFlag(key: PreferenceKey): Promise<boolean>;
  setFlag(key: PreferenceKey, value: boolean): Promise<void>;
  // Texto guardado (null = nada guardado).
  getText(key: PreferenceKey): Promise<string | null>;
  // null apaga a chave.
  setText(key: PreferenceKey, value: string | null): Promise<void>;
}

const TRUE = 'true';
const FALSE = 'false';

export function createPreferencesRepository(database: Database = db): PreferencesRepository {
  const write = (key: PreferenceKey, value: string) =>
    database
      .insert(preferences)
      .values({ key, value })
      .onConflictDoUpdate({ target: preferences.key, set: { value } })
      .run();

  return {
    async getFlag(key) {
      const row = database.select().from(preferences).where(eq(preferences.key, key)).get();
      return row?.value === TRUE;
    },

    async setFlag(key, value) {
      write(key, value ? TRUE : FALSE);
    },

    async getText(key) {
      const row = database.select().from(preferences).where(eq(preferences.key, key)).get();
      return row?.value ?? null;
    },

    async setText(key, value) {
      if (value === null) {
        database.delete(preferences).where(eq(preferences.key, key)).run();
        return;
      }
      write(key, value);
    },
  };
}

export const preferencesRepository = createPreferencesRepository();
