import { useCallback, useMemo, useState } from 'react';

import { DEADLINE_REFRESH_MS } from '@/constants/limits';
import { useNow } from '@/hooks/useNow';
import { ptBR } from '@/i18n/pt-BR';
import { openRoute } from '@/navigation/openRoute';
import { isSameMonth } from '@/utils/date';

import {
  type AgendaMode,
  changeMode,
  dayKey,
  positionAt,
  selectDay,
  stepPosition,
  visibleRange,
} from '../model/agendaCalendar';
import { groupByDay } from '../model/agendaData';
import { calendarService } from '@/features/calendarSync/model/calendarService';

import {
  type AgendaCardItem,
  dayTitle,
  periodTitle,
  toCardItem,
  toMonthCells,
  toWeekStrip,
} from './agendaItems';
import { type AgendaEventItem, groupEventsByDay } from './phoneEventItems';
import { useAgendaCards } from './useAgendaCards';
import { useAgendaPhoneEvents } from './useAgendaPhoneEvents';

const text = ptBR.calendar;

// Um item da lista do dia: um cartão ou um evento do iPhone, na ordem do horário.
export type AgendaDayItem =
  | { kind: 'card'; key: string; item: AgendaCardItem }
  | { kind: 'event'; key: string; item: AgendaEventItem };
// Duas iniciais se repetem (Q e S): a chave é a posição na semana.
const weekdayHeaders = text.weekdayInitials.map((initial, weekday) => ({
  key: String(weekday),
  initial,
}));

// Aba Agenda (Figma "Agenda · Visão mensal/semanal"): Mês ou Semana, as setas para andar, os dias
// com os mini post-its e, embaixo, os cartões do dia escolhido. Abre em hoje. A lista do dia tem
// skeleton até a primeira carga. O estado dos prazos acompanha o relógio.
export function useAgendaViewModel() {
  const now = useNow(DEADLINE_REFRESH_MS);
  const [position, setPosition] = useState(() => positionAt(new Date(), 'month'));
  const range = useMemo(() => visibleRange(position), [position]);
  const { cards, errorText } = useAgendaCards(range);
  const phoneEvents = useAgendaPhoneEvents(range);
  const groups = useMemo(() => groupByDay(cards ?? []), [cards]);
  const eventGroups = useMemo(() => groupEventsByDay(phoneEvents, range), [phoneEvents, range]);

  // Cartões e eventos do dia escolhido: os eventos de dia todo primeiro, depois pelo horário.
  const dayItems = useMemo((): AgendaDayItem[] => {
    const key = dayKey(position.selected);
    const cardItems = (groups.get(key) ?? []).map((card) => ({
      time: new Date(card.dueAt).getTime(),
      entry: { kind: 'card' as const, key: `card-${card.id}`, item: toCardItem(card, now) },
    }));
    const eventItems = (eventGroups.get(key) ?? []).map((item) => ({
      time: item.sortTime,
      entry: { kind: 'event' as const, key: `event-${item.key}`, item },
    }));
    return [...eventItems, ...cardItems].sort((a, b) => a.time - b.time).map(({ entry }) => entry);
  }, [groups, eventGroups, position.selected, now]);
  const dayCardCount = dayItems.filter((entry) => entry.kind === 'card').length;
  const hasCardsInMonth = (cards ?? []).some((card) =>
    isSameMonth(new Date(card.dueAt), position.month),
  );
  const hasEventsInMonth = [...eventGroups.keys()].some((key) =>
    isSameMonth(new Date(`${key}T12:00:00`), position.month),
  );
  const isMonth = position.mode === 'month';

  return {
    title: text.title,
    subtitle: text.subtitle,
    todayLabel: text.today,
    todayA11y: text.todayA11y,
    modeOptions: [
      { value: 'month' as const, label: text.modes.month },
      { value: 'week' as const, label: text.modes.week },
    ],
    mode: position.mode,
    changeMode: useCallback((mode: AgendaMode) => setPosition((p) => changeMode(p, mode)), []),
    periodTitle: periodTitle(position),
    previousA11y: text.previous[position.mode],
    nextA11y: text.next[position.mode],
    goPrevious: useCallback(() => setPosition((p) => stepPosition(p, -1, new Date())), []),
    goNext: useCallback(() => setPosition((p) => stepPosition(p, 1, new Date())), []),
    goToday: useCallback(() => setPosition((p) => positionAt(new Date(), p.mode)), []),
    selectDay: useCallback((date: Date) => setPosition((p) => selectDay(p, date)), []),
    weekdayHeaders,
    monthWeeks: useMemo(
      () => (isMonth ? toMonthCells(position, groups, now, eventGroups) : []),
      [isMonth, position, groups, now, eventGroups],
    ),
    weekDays: useMemo(
      () => (isMonth ? [] : toWeekStrip(position, groups, now, eventGroups)),
      [isMonth, position, groups, now, eventGroups],
    ),
    errorText,
    isLoading: cards === null && errorText === null,
    isLoaded: cards !== null,
    // Mês sem nenhum prazo: o bloco "Nada marcado neste mês" no lugar da lista do dia.
    isMonthEmpty: isMonth && cards !== null && !hasCardsInMonth && !hasEventsInMonth,
    dayTitle: dayTitle(position.selected, now),
    dayCountText:
      dayItems.length > 0 ? text.dayCount(dayCardCount, dayItems.length - dayCardCount) : null,
    dayItems,
    openCardHint: text.openCardHint,
    openEventHint: text.openEventHint,
    empty: {
      dayTitle: text.emptyDayTitle,
      dayMessage: text.emptyDayMessage,
      monthTitle: text.emptyMonthTitle,
      monthMessage: text.emptyMonthMessage,
    },
    openCard: useCallback((cardId: string) => {
      openRoute({ pathname: '/card/[cardId]', params: { cardId } });
    }, []),
    openEvent: useCallback((item: AgendaEventItem) => {
      calendarService
        .openPhoneEvent(item.eventId, item.instanceStartDate)
        .catch((error: unknown) => {
          console.warn('Falha ao abrir o evento do iPhone.', error);
        });
    }, []),
  };
}
