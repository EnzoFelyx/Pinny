import { z } from 'zod';

import type { PhoneCalendar, PhoneEvent } from './calendarService';
import type { CalendarSyncDependencies } from './calendarSync';

type Dependencies = Pick<CalendarSyncDependencies, 'calendar' | 'preferences'>;

const storedIdsSchema = z.array(z.string());

// Os calendários escolhidos pelo usuário (guardados em JSON). Nunca escolheu (ou o valor está
// estragado): os sugeridos (sem aniversários nem assinados). Calendários que não existem mais
// saem da conta.
export function chosenCalendarIds(
  calendars: readonly PhoneCalendar[],
  stored: string | null,
): string[] {
  const existing = new Set(calendars.map((calendar) => calendar.id));
  if (stored !== null) {
    try {
      const parsed = storedIdsSchema.safeParse(JSON.parse(stored));
      if (parsed.success) return parsed.data.filter((id) => existing.has(id));
    } catch {
      // Valor estragado: volta aos sugeridos.
    }
  }
  return calendars.filter((calendar) => calendar.isSuggested).map((calendar) => calendar.id);
}

export interface PhoneCalendarChoice {
  calendars: PhoneCalendar[];
  chosenIds: string[];
}

// Os calendários do iPhone para a folha "Calendários na Agenda", com os escolhidos.
export async function loadPhoneCalendars({
  calendar,
  preferences,
}: Dependencies): Promise<PhoneCalendarChoice> {
  const calendars = await calendar.listPhoneCalendars(await preferences.getText('calendarId'));
  return {
    calendars,
    chosenIds: chosenCalendarIds(calendars, await preferences.getText('phoneCalendarIds')),
  };
}

export async function saveChosenCalendars(
  { preferences }: Pick<Dependencies, 'preferences'>,
  ids: readonly string[],
): Promise<void> {
  await preferences.setText('phoneCalendarIds', JSON.stringify(ids));
}

export interface PhoneEventsResult {
  events: PhoneEvent[];
  // Calendário de cada evento (nome e cor, para a lista do dia).
  calendars: ReadonlyMap<string, PhoneCalendar>;
}

// Eventos do iPhone nos dias à vista, dos calendários escolhidos. null = "Mostrar eventos do
// celular" desligado ou sem acesso ao calendário (a Agenda mostra só os cartões).
export async function loadPhoneEvents(
  dependencies: Dependencies,
  start: Date,
  end: Date,
): Promise<PhoneEventsResult | null> {
  const { calendar, preferences } = dependencies;
  if (!(await preferences.getFlag('phoneEvents'))) return null;
  if ((await calendar.getAccess()) !== 'granted') return null;
  const { calendars, chosenIds } = await loadPhoneCalendars(dependencies);
  const events = await calendar.listPhoneEvents(chosenIds, start, end);
  return { events, calendars: new Map(calendars.map((item) => [item.id, item])) };
}

export async function setPhoneEventsOn(
  { preferences }: Pick<Dependencies, 'preferences'>,
  isOn: boolean,
): Promise<void> {
  await preferences.setFlag('phoneEvents', isOn);
}
