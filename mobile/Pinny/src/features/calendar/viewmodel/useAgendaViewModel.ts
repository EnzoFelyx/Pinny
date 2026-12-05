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
import { dayTitle, periodTitle, toCardItem, toMonthCells, toWeekStrip } from './agendaItems';
import { useAgendaCards } from './useAgendaCards';

const text = ptBR.calendar;
// Duas iniciais se repetem (Q e S): a chave é a posição na semana.
const weekdayHeaders = text.weekdayInitials.map((initial, weekday) => ({
  key: String(weekday),
  initial,
}));

// Aba Agenda (Figma "Agenda · Visão mensal/semanal"): Mês ou Semana, as setas para andar, os dias
// com os mini post-its e, embaixo, os cartões do dia escolhido. Abre em hoje. Sem skeleton
// (decisão do autor, 2026-12-04). O estado dos prazos acompanha o relógio.
export function useAgendaViewModel() {
  const now = useNow(DEADLINE_REFRESH_MS);
  const [position, setPosition] = useState(() => positionAt(new Date(), 'month'));
  const range = useMemo(() => visibleRange(position), [position]);
  const { cards, errorText } = useAgendaCards(range);
  const groups = useMemo(() => groupByDay(cards ?? []), [cards]);

  const dayCards = useMemo(
    () => (groups.get(dayKey(position.selected)) ?? []).map((card) => toCardItem(card, now)),
    [groups, position.selected, now],
  );
  const hasCardsInMonth = (cards ?? []).some((card) =>
    isSameMonth(new Date(card.dueAt), position.month),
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
      () => (isMonth ? toMonthCells(position, groups, now) : []),
      [isMonth, position, groups, now],
    ),
    weekDays: useMemo(
      () => (isMonth ? [] : toWeekStrip(position, groups, now)),
      [isMonth, position, groups, now],
    ),
    errorText,
    isLoaded: cards !== null,
    // Mês sem nenhum prazo: o bloco "Nada marcado neste mês" no lugar da lista do dia.
    isMonthEmpty: isMonth && cards !== null && !hasCardsInMonth,
    dayTitle: dayTitle(position.selected, now),
    dayCountText: dayCards.length > 0 ? text.cardCount(dayCards.length) : null,
    dayCards,
    openCardHint: text.openCardHint,
    empty: {
      dayTitle: text.emptyDayTitle,
      dayMessage: text.emptyDayMessage,
      monthTitle: text.emptyMonthTitle,
      monthMessage: text.emptyMonthMessage,
    },
    openCard: useCallback((cardId: string) => {
      openRoute({ pathname: '/card/[cardId]', params: { cardId } });
    }, []),
  };
}
