import { getDeadlineStatus } from '@/features/card/model/deadline';
import type { DeadlineStatus } from '@/features/card/model/card.types';
import { ptBR } from '@/i18n/pt-BR';
import {
  capitalize,
  formatClockTime,
  formatDayAndMonth,
  formatHour,
  formatMonthAndYear,
  formatWeekday,
  formatWeekdayAndDate,
  isSameDay,
  isSameMonth,
  relativeDayOf,
} from '@/utils/date';

import { type AgendaPosition, dayKey, monthWeeks, weekDays } from '../model/agendaCalendar';
import type { AgendaCard } from '../model/agendaRepository';
import { type AgendaEventItem, eventDotColors } from './phoneEventItems';

const text = ptBR.calendar;
const cardText = ptBR.card;

// Um dia da grade do mês. O mini post-it é o primeiro prazo do dia (com "+N" se houver mais).
export interface AgendaDayCell {
  key: string;
  date: Date;
  dayNumber: string;
  isToday: boolean;
  isSelected: boolean;
  // Dia das pontas da grade (mês vizinho).
  isOutside: boolean;
  chip: { text: string; status: DeadlineStatus } | null;
  moreText: string | null;
  // Pontinhos dos eventos do iPhone no dia, na cor de cada calendário.
  eventColors: string[];
  accessibilityLabel: string;
}

// Um dia da faixa da semana.
export interface AgendaWeekDay {
  key: string;
  date: Date;
  initial: string;
  dayNumber: string;
  isToday: boolean;
  isSelected: boolean;
  hasCards: boolean;
  eventColors: string[];
  accessibilityLabel: string;
}

// Um cartão na lista do dia, no tom do estado do prazo.
export interface AgendaCardItem {
  id: string;
  timeText: string;
  title: string;
  meta: string;
  status: DeadlineStatus;
  accessibilityLabel: string;
}

function statusOf(card: AgendaCard, now: Date): DeadlineStatus {
  return getDeadlineStatus(card, now) ?? 'normal';
}

function dayLabel(date: Date, now: Date, cards: number, events: number): string {
  return text.dayA11y(capitalize(formatWeekdayAndDate(date)), isSameDay(date, now), cards, events);
}

type EventGroups = ReadonlyMap<string, readonly AgendaEventItem[]>;

export function toCardItem(card: AgendaCard, now: Date): AgendaCardItem {
  const due = new Date(card.dueAt);
  const status = statusOf(card, now);
  const priority = card.priority ? cardText.priority[card.priority] : null;
  const checklist = card.checklist
    ? cardText.checklist(card.checklist.done, card.checklist.total)
    : null;
  return {
    id: card.id,
    timeText: formatHour(due),
    title: card.title,
    meta: [card.boardTitle, card.columnTitle, priority, checklist].filter(Boolean).join(' · '),
    status,
    accessibilityLabel: text.cardA11y([
      card.title,
      text.cardTime(formatClockTime(due)),
      card.boardTitle,
      card.columnTitle,
      card.priority ? cardText.priorityA11y[card.priority] : '',
      card.checklist ? cardText.summaryChecklist(card.checklist.done, card.checklist.total) : '',
      cardText.deadlineStatus[status],
    ]),
  };
}

export function toMonthCells(
  position: AgendaPosition,
  groups: ReadonlyMap<string, readonly AgendaCard[]>,
  now: Date,
  eventGroups: EventGroups = new Map(),
): AgendaDayCell[][] {
  return monthWeeks(position.month).map((week) =>
    week.map((date) => {
      const key = dayKey(date);
      const [first, ...rest] = groups.get(key) ?? [];
      return {
        key,
        date,
        dayNumber: String(date.getDate()),
        isToday: isSameDay(date, now),
        isSelected: isSameDay(date, position.selected),
        isOutside: !isSameMonth(date, position.month),
        chip: first
          ? { text: formatHour(new Date(first.dueAt)), status: statusOf(first, now) }
          : null,
        moreText: rest.length > 0 ? text.more(rest.length) : null,
        eventColors: eventDotColors(eventGroups.get(key)),
        accessibilityLabel: dayLabel(
          date,
          now,
          (first ? 1 : 0) + rest.length,
          eventGroups.get(key)?.length ?? 0,
        ),
      };
    }),
  );
}

export function toWeekStrip(
  position: AgendaPosition,
  groups: ReadonlyMap<string, readonly AgendaCard[]>,
  now: Date,
  eventGroups: EventGroups = new Map(),
): AgendaWeekDay[] {
  return weekDays(position.selected).map((date) => {
    const key = dayKey(date);
    const count = groups.get(key)?.length ?? 0;
    return {
      key,
      date,
      initial: text.weekdayInitials[date.getDay()] ?? '',
      dayNumber: String(date.getDate()),
      isToday: isSameDay(date, now),
      isSelected: isSameDay(date, position.selected),
      hasCards: count > 0,
      eventColors: eventDotColors(eventGroups.get(key)),
      accessibilityLabel: dayLabel(date, now, count, eventGroups.get(key)?.length ?? 0),
    };
  });
}

// "Maio de 2026" ou "18 – 24 de maio".
export function periodTitle(position: AgendaPosition): string {
  if (position.mode === 'month') return formatMonthAndYear(position.month);
  const days = weekDays(position.selected);
  const first = days[0] ?? position.selected;
  const last = days[days.length - 1] ?? position.selected;
  const start = isSameMonth(first, last) ? String(first.getDate()) : formatDayAndMonth(first);
  return text.weekRange(start, formatDayAndMonth(last));
}

// "Hoje, segunda · 18 de maio" ou "Quarta · 20 de maio".
export function dayTitle(date: Date, now: Date): string {
  const relative = relativeDayOf(date, now);
  const weekday = formatWeekday(date);
  return text.dayTitle(
    relative ? text.relativeDays[relative] : null,
    relative ? weekday : capitalize(weekday),
    formatDayAndMonth(date),
  );
}
