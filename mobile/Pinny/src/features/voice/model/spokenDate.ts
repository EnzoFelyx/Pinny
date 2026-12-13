import { DEFAULT_DUE_HOUR } from '@/constants/limits';
import { addDays, startOfDay } from '@/utils/date';

import { NUMBER_WORD_PATTERN, readNumber, type TextRange } from './spokenText';

// Data e horário ditos numa frase em português, lidos na frase "plana" (toPlain): "hoje",
// "amanhã", "depois de amanhã", "sexta (que vem)", "dia 15 (de maio)", "em 3 dias" e "às 14h",
// "14:30", "às dez da manhã", "às 3 e meia da tarde", "meio-dia".

const WEEKDAYS = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'] as const;
const MONTHS = [
  'janeiro',
  'fevereiro',
  'marco',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
] as const;
const HOURS_PER_HALF_DAY = 12;
const HALF_HOUR = 30;
// "Às 3" sem "da manhã" ou "da tarde": até as 6, quase sempre é de tarde.
const LAST_AMBIGUOUS_HOUR = 6;

const RELATIVE_DAY = /\b(?:(?:para|pra) )?(depois de amanha|amanha|hoje)\b/;
const WEEKDAY = new RegExp(
  `\\b(?:(?:n[ao]|para|pra|ate)(?: [ao])? )?(?:(?:proxim[ao]) )?(${WEEKDAYS.join('|')})(?:[- ]feira)?( que vem| da semana que vem)?\\b`,
);
const DAY_OF_MONTH = new RegExp(
  `\\b(?:(?:n?o|para o|pra o|ate o) )?dia (\\d{1,2})(?: de (${MONTHS.join('|')}))?\\b`,
);
const IN_DAYS = new RegExp(
  `\\bdaqui a (\\d{1,2}|${NUMBER_WORD_PATTERN}) dias?\\b|\\bem (\\d{1,2}|${NUMBER_WORD_PATTERN}) dias\\b`,
);
const NOON = /\b(?:(?:ao|as|a) )?(meio[- ]dia|meia[- ]noite)( e meia)?\b/;
const TIME = new RegExp(
  `\\b(?:(as|a|ao|pelas) )?(\\d{1,2}|${NUMBER_WORD_PATTERN})(?:(h|:)(\\d{2})?| (horas?))?( e meia)?(?: (da manha|de manha|da tarde|de tarde|da noite|de noite))?\\b`,
  'g',
);

interface Found<T> {
  value: T;
  range: TextRange;
}

function rangeOf(match: RegExpMatchArray): TextRange {
  const start = match.index ?? 0;
  return [start, start + match[0].length];
}

function findDay(plain: string, now: Date): Found<Date> | null {
  const today = startOfDay(now);
  const relative = plain.match(RELATIVE_DAY);
  if (relative) {
    const offset = { hoje: 0, amanha: 1, 'depois de amanha': 2 }[relative[1] as 'hoje'];
    return { value: addDays(today, offset), range: rangeOf(relative) };
  }
  const weekday = plain.match(WEEKDAY);
  if (weekday) {
    const target = WEEKDAYS.indexOf(weekday[1] as (typeof WEEKDAYS)[number]);
    let ahead = (target - today.getDay() + 7) % 7;
    if (ahead === 0 && (weekday[2] || /proxim/.test(weekday[0]))) ahead = 7;
    return { value: addDays(today, ahead), range: rangeOf(weekday) };
  }
  const day = plain.match(DAY_OF_MONTH);
  if (day) {
    const dayNumber = Number(day[1]);
    const month = day[2]
      ? MONTHS.indexOf(day[2] as (typeof MONTHS)[number])
      : today.getMonth() + (dayNumber < today.getDate() ? 1 : 0);
    let date = new Date(today.getFullYear(), month, dayNumber);
    if (date < today) date = new Date(today.getFullYear() + 1, month, dayNumber);
    return { value: date, range: rangeOf(day) };
  }
  const inDays = plain.match(IN_DAYS);
  const count = inDays ? readNumber(inDays[1] ?? inDays[2] ?? '') : null;
  if (inDays && count !== null) return { value: addDays(today, count), range: rangeOf(inDays) };
  return null;
}

export interface Clock {
  hours: number;
  minutes: number;
}

function toAfternoon(hours: number, period: string | undefined, isAmbiguous: boolean): number {
  if (period?.endsWith('manha')) return hours === HOURS_PER_HALF_DAY ? 0 : hours;
  if (period) return hours < HOURS_PER_HALF_DAY ? hours + HOURS_PER_HALF_DAY : hours;
  return isAmbiguous && hours >= 1 && hours <= LAST_AMBIGUOUS_HOUR
    ? hours + HOURS_PER_HALF_DAY
    : hours;
}

function overlaps(a: TextRange, b: TextRange | undefined): boolean {
  return !!b && a[0] < b[1] && b[0] < a[1];
}

// dayRange: o trecho do dia, que não pode ser lido como horário ("daqui a 3 dias").
function findTime(plain: string, dayRange?: TextRange): Found<Clock> | null {
  const noon = plain.match(NOON);
  if (noon) {
    const hours = noon[1]?.startsWith('meio') ? HOURS_PER_HALF_DAY : 0;
    return { value: { hours, minutes: noon[2] ? HALF_HOUR : 0 }, range: rangeOf(noon) };
  }
  for (const match of plain.matchAll(TIME)) {
    const [, preposition, number, separator, minutesText, hoursWord, half, period] = match;
    // Número solto ("20 páginas", "dia 15") não é horário: precisa do "às" ou do "h"/"horas".
    if (!preposition && !separator && !hoursWord) continue;
    if (overlaps(rangeOf(match), dayRange)) continue;
    const hours = readNumber(number ?? '');
    const minutes = half ? HALF_HOUR : Number(minutesText ?? 0);
    if (hours === null || hours > 23 || minutes > 59) continue;
    const isAmbiguous = !separator;
    return {
      value: { hours: toAfternoon(hours, period, isAmbiguous), minutes },
      range: rangeOf(match),
    };
  }
  return null;
}

export interface SpokenDueDate {
  dueAt: Date | null;
  // O dia e o horário achados, separados (a IA completa o que faltar).
  day: Date | null;
  clock: Clock | null;
  ranges: TextRange[];
}

// Junta o dia e o horário ditos (das regras ou da IA). Só o dia: às 9h (o padrão do app). Só o
// horário: hoje, ou amanhã se já passou. Nenhum dos dois: sem prazo.
export function combineDueDate(day: Date | null, clock: Clock | null, now: Date): Date | null {
  if (!day && !clock) return null;
  const time = clock ?? { hours: DEFAULT_DUE_HOUR, minutes: 0 };
  const due = new Date(day ?? startOfDay(now));
  due.setHours(time.hours, time.minutes, 0, 0);
  return !day && due <= now ? addDays(due, 1) : due;
}

export function findDueDate(plain: string, now: Date): SpokenDueDate {
  const day = findDay(plain, now);
  const time = findTime(plain, day?.range);
  const ranges = [day?.range, time?.range].filter((range): range is TextRange => !!range);
  const found = { day: day?.value ?? null, clock: time?.value ?? null };
  return { ...found, dueAt: combineDueDate(found.day, found.clock, now), ranges };
}
