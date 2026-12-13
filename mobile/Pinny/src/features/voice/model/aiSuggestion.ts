import { z } from 'zod';

import { PRIORITIES } from '@/db/schema';
import { capitalize } from '@/utils/date';
import { normalizeForSearch } from '@/utils/text';

import { type CardDraft, cardDraftSchema, type DraftContext } from './cardDraft';
import { type Clock, combineDueDate, findDueDate } from './spokenDate';
import { interpretByRules } from './ruleInterpreter';
import { NUMBER_WORD_PATTERN, toPlain } from './spokenText';

// A resposta da IA da Apple é dado externo: passa pelo Zod e por estas regras antes da prévia.
// Campos vazios = não dito. Qualquer coisa fora do formato vira "não dito", e um título vazio
// faz o app cair nas regras.

const DESCRIPTION_MAX = 2000;

export const aiSuggestionSchema = z.object({
  title: z.string(),
  details: z.string().default(''),
  dueDate: z.string().default(''),
  dueTime: z.string().default(''),
  priority: z.enum(['none', ...PRIORITIES]).catch('none'),
  column: z.string().default(''),
});

export type AiSuggestion = z.infer<typeof aiSuggestionSchema>;

// Palavras de dia e de horário na frase (já "plana": minúsculas e sem acento). Sem elas, o prazo
// da IA é ignorado: o modelo às vezes agenda frases que não falam de tempo nenhum.
const DAY_WORDS =
  /\b(?:hoje|amanha|domingo|segunda|terca|quarta|quinta|sexta|sabado|semana|mes|ano|dias?|proxim[oa]|que vem|daqui|janeiro|fevereiro|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro|feriado|natal|\d{1,2}\/\d{1,2})\b/;
const TIME_WORDS = new RegExp(
  `\\b(?:\\d{1,2}(?::\\d{2})? ?h(?:oras?)?|\\d{1,2}:\\d{2}|as (?:\\d{1,2}|${NUMBER_WORD_PATTERN})|horas?|manha|tarde|noite|madrugada|meio[ -]dia|meia[ -]noite|cedo|cedinho)\\b`,
);

const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME = /^([01]?\d|2[0-3]):([0-5]\d)$/;

// "2026-12-15" → o dia no fuso do aparelho; data que não existe ou que já passou = não dito.
function readDay(value: string, now: Date): Date | null {
  const match = value.trim().match(DAY);
  if (!match) return null;
  const [year, month, day] = [Number(match[1]), Number(match[2]) - 1, Number(match[3])];
  const date = new Date(year, month, day);
  if (date.getFullYear() !== year || date.getMonth() !== month || date.getDate() !== day) {
    return null;
  }
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return date < today ? null : date;
}

function readTime(value: string): Clock | null {
  const match = value.trim().match(TIME);
  return match ? { hours: Number(match[1]), minutes: Number(match[2]) } : null;
}

// O que as regras acham é determinístico e testado: o dia e o horário delas valem primeiro, cada
// um por si. A IA completa o que as regras não entendem ("no fim do mês", "cedinho"), mas só se
// a frase falou de dia ou de horário.
function dueAtFor(suggestion: AiSuggestion, spoken: string, now: Date): Date | null {
  const plain = toPlain(spoken);
  const byRules = findDueDate(plain, now);
  const aiDay = DAY_WORDS.test(plain) ? readDay(suggestion.dueDate, now) : null;
  const aiClock = TIME_WORDS.test(plain) ? readTime(suggestion.dueTime) : null;
  return combineDueDate(byRules.day ?? aiDay, byRules.clock ?? aiClock, now);
}

// A coluna só vale se o nome dela foi mesmo dito (o modelo às vezes escolhe uma da lista).
function columnIdFor(suggestion: AiSuggestion, spoken: string, context: DraftContext): string {
  const name = normalizeForSearch(suggestion.column);
  if (!name || !normalizeForSearch(spoken).includes(name)) return context.columnId;
  const column = context.columns.find((item) => normalizeForSearch(item.title) === name);
  return column?.id ?? context.columnId;
}

// Palavras com mais de 2 letras, sem acento: "de", "a" e "às" não contam.
const SHORT_WORD_MAX = 2;

function wordsOf(text: string): string[] {
  return normalizeForSearch(text)
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > SHORT_WORD_MAX);
}

// A IA não acrescenta palavras: o texto dela só vale se cada palavra foi dita (ex.: "picolé" não
// pode virar "Comprar picolé").
function usesOnlySpokenWords(text: string, spoken: string): boolean {
  const said = new Set(wordsOf(spoken));
  return wordsOf(text).every((word) => said.has(word));
}

export function toCardDraft(
  suggestion: AiSuggestion,
  spoken: string,
  context: DraftContext,
): CardDraft {
  const aiTitle = capitalize(suggestion.title.trim());
  // Título vazio: o interpretador cai nas regras inteiras. Com palavra inventada, só o título é
  // o das regras.
  const title =
    aiTitle === '' || usesOnlySpokenWords(aiTitle, spoken)
      ? aiTitle
      : interpretByRules(spoken, context).title;
  const aiDetails = suggestion.details.trim().slice(0, DESCRIPTION_MAX);
  const details = usesOnlySpokenWords(aiDetails, spoken) ? aiDetails : '';
  const isSameAsTitle = normalizeForSearch(details) === normalizeForSearch(title);

  return cardDraftSchema.parse({
    title,
    description: isSameAsTitle ? '' : capitalize(details),
    dueAt: dueAtFor(suggestion, spoken, context.now)?.toISOString() ?? null,
    priority: suggestion.priority === 'none' ? null : suggestion.priority,
    columnId: columnIdFor(suggestion, spoken, context),
  });
}
