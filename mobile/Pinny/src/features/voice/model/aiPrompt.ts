import { addDays, formatWeekday } from '@/utils/date';

import type { DraftContext } from './cardDraft';

// O pedido para a IA da Apple. O modelo do aparelho é pequeno e erra conta de data, então o
// pedido já traz o calendário dos próximos dias pronto: ele só escolhe o dia da lista.

const CALENDAR_DAYS = 15;

export const CARD_INSTRUCTIONS = [
  'Você ajuda a anotar tarefas num quadro de cartões.',
  'Recebe uma frase falada em português do Brasil e preenche os campos do cartão.',
  'Use só o que a frase diz. Não invente prazo, prioridade, coluna nem detalhes.',
  'O título é a tarefa em poucas palavras, sem "me lembra de", sem o prazo e sem a prioridade.',
  'Use só palavras da frase: não acrescente verbos nem palavras que não foram ditos.',
  'Se a frase for curta, o título é a própria frase.',
  'Se a frase não falar de dia, deixe o dia vazio; se não falar de horário, deixe o horário vazio.',
  'Para o dia, use a data do calendário do pedido que corresponde ao que foi dito.',
  'Horário sem "da manhã" de 1 a 6 costuma ser de tarde (às 3 = 15:00).',
].join(' ');

const pad = (value: number) => String(value).padStart(2, '0');

// "2026-12-12" no fuso do aparelho.
export function toLocalDay(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

const DAY_NAMES = ['hoje', 'amanhã', 'depois de amanhã'];

function calendarLines(now: Date): string[] {
  return Array.from({ length: CALENDAR_DAYS }, (_, offset) => {
    const day = addDays(now, offset);
    const name = DAY_NAMES[offset];
    return `- ${toLocalDay(day)}: ${formatWeekday(day)}${name ? ` (${name})` : ''}`;
  });
}

export function buildCardPrompt(spoken: string, context: DraftContext): string {
  const columns = context.columns.map((column) => `- ${column.title}`);
  return [
    `Agora: ${toLocalDay(context.now)}, ${pad(context.now.getHours())}:${pad(context.now.getMinutes())}.`,
    'Calendário dos próximos dias:',
    ...calendarLines(context.now),
    'Colunas do quadro:',
    ...(columns.length > 0 ? columns : ['- (nenhuma)']),
    `Frase: "${spoken}"`,
  ].join('\n');
}
