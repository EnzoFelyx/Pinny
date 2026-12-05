import { addDays, isSameMonth, startOfDay, startOfMonth } from '@/utils/date';

const DAYS_PER_WEEK = 7;

export type AgendaMode = 'month' | 'week';

// O que a Agenda mostra: a visão, o dia escolhido e o mês à vista (dia 1, à meia-noite).
export interface AgendaPosition {
  mode: AgendaMode;
  selected: Date;
  month: Date;
}

// Intervalo de datas [início, fim) cujos prazos a tela precisa.
export interface DateRange {
  start: Date;
  end: Date;
}

// Domingo da semana da data (a semana começa no domingo, como o calendário nativo em pt-BR;
// decisão do autor, 2026-12-04).
export function startOfWeek(date: Date): Date {
  const day = startOfDay(date);
  return addDays(day, -day.getDay());
}

export function weekDays(date: Date): Date[] {
  const start = startOfWeek(date);
  return Array.from({ length: DAYS_PER_WEEK }, (_, index) => addDays(start, index));
}

// Semanas da grade do mês, de domingo a sábado, com os dias das pontas dos meses vizinhos.
export function monthWeeks(month: Date): Date[][] {
  const first = startOfMonth(month);
  const weeks: Date[][] = [];
  let weekStart = startOfWeek(first);
  while (weeks.length === 0 || isSameMonth(weekStart, first)) {
    weeks.push(weekDays(weekStart));
    weekStart = addDays(weekStart, DAYS_PER_WEEK);
  }
  return weeks;
}

// Chave do dia no fuso do aparelho ("2026-05-18"), para agrupar os prazos por dia.
export function dayKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

// Dias à vista: a grade inteira do mês (com as pontas) ou a semana do dia escolhido.
export function visibleRange({ mode, selected, month }: AgendaPosition): DateRange {
  if (mode === 'week') {
    const start = startOfWeek(selected);
    return { start, end: addDays(start, DAYS_PER_WEEK) };
  }
  const weeks = monthWeeks(month);
  const lastWeek = weeks[weeks.length - 1] ?? [];
  const start = weeks[0]?.[0] ?? startOfMonth(month);
  const lastDay = lastWeek[lastWeek.length - 1] ?? start;
  return { start, end: addDays(lastDay, 1) };
}

// Ao abrir e ao tocar em "Hoje": o dia de hoje, no mês dele, na visão em uso.
export function positionAt(date: Date, mode: AgendaMode): AgendaPosition {
  const selected = startOfDay(date);
  return { mode, selected, month: startOfMonth(selected) };
}

// Tocar num dia: escolhe o dia e, se ele for de um mês vizinho (as pontas da grade), vai para ele.
export function selectDay(position: AgendaPosition, date: Date): AgendaPosition {
  const selected = startOfDay(date);
  return { ...position, selected, month: startOfMonth(selected) };
}

// As setas: um mês (o dia escolhido vira o dia 1, ou hoje se hoje estiver nesse mês) ou uma
// semana (o dia escolhido anda 7 dias).
export function stepPosition(position: AgendaPosition, step: 1 | -1, today: Date): AgendaPosition {
  if (position.mode === 'week') {
    return selectDay(position, addDays(position.selected, step * DAYS_PER_WEEK));
  }
  const month = startOfMonth(position.month, step);
  const selected = isSameMonth(today, month) ? startOfDay(today) : month;
  return { ...position, selected, month };
}

// Trocar Mês/Semana mantém o dia escolhido.
export function changeMode(position: AgendaPosition, mode: AgendaMode): AgendaPosition {
  return { mode, selected: position.selected, month: startOfMonth(position.selected) };
}
