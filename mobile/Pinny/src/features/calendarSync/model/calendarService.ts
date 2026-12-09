import {
  CalendarType,
  createCalendar,
  EntityTypes,
  ExpoCalendar,
  ExpoCalendarEvent,
  getCalendarPermissions,
  getCalendars,
  getDefaultCalendarSync,
  listEvents,
  requestCalendarPermissions,
} from 'expo-calendar';
import { Linking } from 'react-native';

import { ptBR } from '@/i18n/pt-BR';
import { colors } from '@/theme';

import type { PlannedEvent } from './calendarEventPlan';

export type CalendarAccess = 'granted' | 'denied' | 'undetermined';

// Um calendário do iPhone que pode aparecer na Agenda.
export interface PhoneCalendar {
  id: string;
  title: string;
  // Cor do calendário no iPhone (null = sem cor).
  color: string | null;
  // Sugerido para começar marcado: não é de aniversários nem assinado (ex.: Feriados).
  isSuggested: boolean;
}

// Um evento do iPhone (de um calendário escolhido), só para mostrar na Agenda.
export interface PhoneEvent {
  id: string;
  calendarId: string;
  title: string;
  startDate: string;
  endDate: string;
  isAllDay: boolean;
}

// Calendário do iPhone (expo-calendar), atrás de uma interface para os testes. O Pinny escreve só
// no calendário "Pinny" que ele mesmo cria e, se o usuário ligar "Mostrar eventos do celular", lê
// os eventos dos calendários escolhidos para mostrar na Agenda (nada é guardado nem sai do
// aparelho).
export interface CalendarService {
  getAccess(): Promise<CalendarAccess>;
  // Mostra o pedido do sistema. true = liberado.
  requestAccess(): Promise<boolean>;
  // O id do calendário "Pinny": o guardado, se ele ainda existe, ou um novo.
  ensureCalendar(storedId: string | null): Promise<{ calendarId: string; isNew: boolean }>;
  createEvent(calendarId: string, event: PlannedEvent): Promise<string>;
  // false = o evento não existe mais (apagado no app Calendário).
  updateEvent(eventId: string, event: PlannedEvent): Promise<boolean>;
  deleteEvent(eventId: string): Promise<void>;
  // Apaga o calendário "Pinny" com todos os eventos dele.
  deleteCalendar(calendarId: string): Promise<void>;
  // Ajustes do iPhone, na página do Pinny (para religar o acesso ao calendário).
  openSettings(): Promise<void>;
  // Os calendários de eventos do iPhone, sem o "Pinny" (os prazos já aparecem como cartões).
  listPhoneCalendars(pinnyCalendarId: string | null): Promise<PhoneCalendar[]>;
  listPhoneEvents(calendarIds: readonly string[], start: Date, end: Date): Promise<PhoneEvent[]>;
  // Mostra o evento na tela do sistema (a ocorrência do dia, nos repetidos).
  openPhoneEvent(eventId: string, instanceStartDate: string): Promise<void>;
}

// Aniversários e calendários assinados (ex.: Feriados) começam desmarcados.
const NOT_SUGGESTED: ReadonlySet<string> = new Set([
  CalendarType.BIRTHDAYS,
  CalendarType.SUBSCRIBED,
]);

function toIso(value: string | Date): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function eventDetails(event: PlannedEvent) {
  return {
    title: event.title,
    startDate: event.startDate,
    endDate: event.endDate,
    notes: event.notes,
  };
}

async function findCalendar(calendarId: string): Promise<ExpoCalendar | null> {
  try {
    return await ExpoCalendar.get(calendarId);
  } catch {
    return null;
  }
}

export const calendarService: CalendarService = {
  async getAccess() {
    const permission = await getCalendarPermissions();
    if (permission.granted) return 'granted';
    return permission.canAskAgain ? 'undetermined' : 'denied';
  },

  async requestAccess() {
    return (await requestCalendarPermissions()).granted;
  },

  async ensureCalendar(storedId) {
    if (storedId && (await findCalendar(storedId))) return { calendarId: storedId, isNew: false };
    // Na mesma conta do calendário padrão (iCloud ou "No iPhone"), para aparecer no app Calendário.
    const source = getDefaultCalendarSync().source;
    const calendar = await createCalendar({
      title: ptBR.appName,
      name: ptBR.appName,
      color: colors.primary,
      entityType: EntityTypes.EVENT,
      sourceId: source.id,
      source,
    });
    return { calendarId: calendar.id, isNew: true };
  },

  async createEvent(calendarId, event) {
    const calendar = await ExpoCalendar.get(calendarId);
    const created = await calendar.createEvent(eventDetails(event));
    return created.id;
  },

  async updateEvent(eventId, event) {
    let existing: ExpoCalendarEvent;
    try {
      existing = await ExpoCalendarEvent.get(eventId);
    } catch {
      return false;
    }
    await existing.update(eventDetails(event));
    return true;
  },

  async deleteEvent(eventId) {
    try {
      await (await ExpoCalendarEvent.get(eventId)).delete();
    } catch {
      // Já foi apagado no app Calendário: nada a fazer.
    }
  },

  async deleteCalendar(calendarId) {
    const calendar = await findCalendar(calendarId);
    if (calendar) await calendar.delete();
  },

  openSettings() {
    return Linking.openSettings();
  },

  async listPhoneCalendars(pinnyCalendarId) {
    const calendars = await getCalendars(EntityTypes.EVENT);
    return calendars
      .filter((calendar) => calendar.id !== pinnyCalendarId)
      .map((calendar) => ({
        id: calendar.id,
        title: calendar.title,
        color: calendar.color ?? null,
        isSuggested: !NOT_SUGGESTED.has(calendar.type ?? ''),
      }));
  },

  async listPhoneEvents(calendarIds, start, end) {
    if (calendarIds.length === 0) return [];
    const events = await listEvents([...calendarIds], start, end);
    return events.map((event) => ({
      id: event.id,
      calendarId: event.calendarId,
      title: event.title,
      startDate: toIso(event.startDate),
      endDate: toIso(event.endDate),
      isAllDay: event.allDay,
    }));
  },

  async openPhoneEvent(eventId, instanceStartDate) {
    const event = await ExpoCalendarEvent.get(eventId);
    await event.openInCalendar({ instanceStartDate });
  },
};
