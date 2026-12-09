const LOCALE = 'pt-BR';

// "segunda" vira "Segunda".
export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// "segunda" (sem o "-feira", como no Figma).
export function formatWeekday(date: Date): string {
  return new Intl.DateTimeFormat(LOCALE, { weekday: 'long' }).format(date).replace('-feira', '');
}

// "18 de maio".
export function formatDayAndMonth(date: Date): string {
  return new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'long' }).format(date);
}

// "segunda, 18 de maio" (sem o "-feira", como no Figma).
export function formatWeekdayAndDate(date: Date): string {
  return `${formatWeekday(date)}, ${formatDayAndMonth(date)}`;
}

// "Maio de 2026".
export function formatMonthAndYear(date: Date): string {
  return capitalize(
    new Intl.DateTimeFormat(LOCALE, { month: 'long', year: 'numeric' }).format(date),
  );
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

// "10h" ou "10h30".
export function formatHour(date: Date): string {
  const minutes = date.getMinutes();
  return minutes === 0
    ? `${date.getHours()}h`
    : `${date.getHours()}h${String(minutes).padStart(2, '0')}`;
}

// "17 mai" (mês curto, sem o "de" e sem ponto, como no Figma).
export function formatShortDate(date: Date): string {
  const month = new Intl.DateTimeFormat(LOCALE, { month: 'short' }).format(date).replace('.', '');
  return `${date.getDate()} ${month}`;
}

// "10:00" (como no bloco de prazo do Figma).
export function formatClockTime(date: Date): string {
  return new Intl.DateTimeFormat(LOCALE, { hour: '2-digit', minute: '2-digit' }).format(date);
}

export interface RelativeDayLabels {
  yesterday: string;
  today: string;
  tomorrow: string;
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export type RelativeDay = keyof RelativeDayLabels;

// Ontem, hoje ou amanhã em relação a now; null nos outros dias.
export function relativeDayOf(date: Date, now: Date): RelativeDay | null {
  if (isSameDay(date, now)) return 'today';
  if (isSameDay(date, addDays(now, 1))) return 'tomorrow';
  if (isSameDay(date, addDays(now, -1))) return 'yesterday';
  return null;
}

// "17 mai"; de outro ano, "17 mai 2025".
export function formatShortDateWithYear(date: Date, now: Date): string {
  const year = date.getFullYear() === now.getFullYear() ? '' : ` ${date.getFullYear()}`;
  return `${formatShortDate(date)}${year}`;
}

// "Hoje, 18 mai", "Amanhã, 19 mai" ou "Sex, 22 mai"; de outro ano, "Sex, 22 mai 2027".
export function formatDayWithDate(date: Date, now: Date, labels: RelativeDayLabels): string {
  const relative = relativeDayOf(date, now);
  const weekday = new Intl.DateTimeFormat(LOCALE, { weekday: 'short' })
    .format(date)
    .replace('.', '');
  const day = relative ? labels[relative] : capitalize(weekday);
  return `${day}, ${formatShortDateWithYear(date, now)}`;
}

// Prazo do cartão: no dia de hoje mostra o horário; nos outros dias, só a data (com o ano se for
// outro).
export function formatDueDate(due: Date, now: Date, todayLabel: (time: string) => string): string {
  return isSameDay(due, now) ? todayLabel(formatHour(due)) : formatShortDateWithYear(due, now);
}

// Meia-noite do mesmo dia (no fuso do aparelho).
export function startOfDay(date: Date): Date {
  const day = new Date(date);
  day.setHours(0, 0, 0, 0);
  return day;
}

// Dia 1 do mês da data, à meia-noite; months anda meses para frente ou para trás.
export function startOfMonth(date: Date, months = 0): Date {
  return new Date(date.getFullYear(), date.getMonth() + months, 1);
}

export function isSameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}
