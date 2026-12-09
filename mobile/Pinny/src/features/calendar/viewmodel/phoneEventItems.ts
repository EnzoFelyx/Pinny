import type { PhoneEventsResult } from '@/features/calendarSync/model/phoneEvents';
import { ptBR } from '@/i18n/pt-BR';
import { colors } from '@/theme';
import { addDays, formatClockTime, formatHour, startOfDay } from '@/utils/date';

import { dayKey, type DateRange } from '../model/agendaCalendar';

const text = ptBR.calendar;
// No máximo 3 pontinhos (um por calendário) em cada dia da grade.
const MAX_DOTS = 3;

// Um evento do iPhone na Agenda (só para ver; tocar abre o evento na tela do sistema).
export interface AgendaEventItem {
  // Único por ocorrência (o mesmo evento repetido aparece em vários dias).
  key: string;
  eventId: string;
  instanceStartDate: string;
  // Ordem na lista do dia: os de dia todo primeiro (0), depois pelo horário.
  sortTime: number;
  timeText: string;
  title: string;
  calendarTitle: string;
  // Cor do calendário no iPhone (é dado do usuário, não do tema).
  color: string;
  accessibilityLabel: string;
}

function toEventItem(
  event: PhoneEventsResult['events'][number],
  calendar: { title: string; color: string | null } | undefined,
  day: Date,
): AgendaEventItem {
  const start = new Date(event.startDate);
  const calendarTitle = calendar?.title ?? '';
  const timeText = event.isAllDay ? text.allDay : formatHour(start);
  return {
    key: `${event.id}|${event.startDate}|${dayKey(day)}`,
    eventId: event.id,
    instanceStartDate: event.startDate,
    sortTime: event.isAllDay ? 0 : start.getTime(),
    timeText,
    title: event.title,
    calendarTitle,
    color: calendar?.color ?? colors.textSecondary,
    accessibilityLabel: text.eventA11y(
      event.title,
      event.isAllDay ? text.allDay : text.cardTime(formatClockTime(start)),
      calendarTitle,
    ),
  };
}

// Os dias de um evento à vista: o de dia todo aparece em cada dia que ocupa; o com horário, no dia
// em que começa.
function daysOf(event: PhoneEventsResult['events'][number], range: DateRange): Date[] {
  const start = new Date(event.startDate);
  if (!event.isAllDay) return [startOfDay(start)];
  const end = new Date(event.endDate);
  const days: Date[] = [];
  for (let day = startOfDay(start); day < end; day = addDays(day, 1)) {
    if (day >= range.start && day < range.end) days.push(day);
  }
  return days.length > 0 ? days : [startOfDay(start)];
}

// Eventos do iPhone por dia (chave dayKey), já em ordem: dia todo primeiro, depois pelo horário.
export function groupEventsByDay(
  result: PhoneEventsResult | null,
  range: DateRange,
): Map<string, AgendaEventItem[]> {
  const groups = new Map<string, AgendaEventItem[]>();
  for (const event of result?.events ?? []) {
    const calendar = result?.calendars.get(event.calendarId);
    for (const day of daysOf(event, range)) {
      const key = dayKey(day);
      groups.set(key, [...(groups.get(key) ?? []), toEventItem(event, calendar, day)]);
    }
  }
  for (const [key, items] of groups) {
    groups.set(
      key,
      [...items].sort((a, b) => a.sortTime - b.sortTime),
    );
  }
  return groups;
}

// As cores dos pontinhos de um dia (uma por calendário, até 3).
export function eventDotColors(items: readonly AgendaEventItem[] | undefined): string[] {
  return [...new Set((items ?? []).map((item) => item.color))].slice(0, MAX_DOTS);
}
