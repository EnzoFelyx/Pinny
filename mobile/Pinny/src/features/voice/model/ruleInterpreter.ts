import type { Priority } from '@/features/card/model/card.types';
import { capitalize } from '@/utils/date';

import {
  type CardDraft,
  type CardInterpreter,
  cardDraftSchema,
  type DraftColumn,
  type DraftContext,
} from './cardDraft';
import { findDueDate } from './spokenDate';
import { removeRanges, type TextRange, toPlain } from './spokenText';

// Interpretador por regras, para aparelhos sem a IA da Apple (decisão do autor, 2026-12-08):
// tira da frase o prazo, a prioridade e a coluna ditos com todas as letras, e o que sobra vira o
// título. Ex.: "Me lembra de estudar amanhã às 14h, prioridade alta" → "Estudar", amanhã 14:00,
// alta. Sem descrição: na prévia, o usuário confere e edita.

const PRIORITY = /\b(?:(?:com|de) )?(?:prioridade (alta|media|baixa)|(urgente))\b|\b(importante)\b/;
const PRIORITY_BY_WORD: Readonly<Record<string, Priority>> = {
  alta: 'high',
  urgente: 'high',
  importante: 'high',
  media: 'medium',
  baixa: 'low',
};

// Começos de frase que não fazem parte do título ("Me lembra de…", "Preciso…", "Anota que…").
const LEADING_FILLER =
  /^(?:(?:ok|ei|oi|pinny)[,!]? )*(?:(?:me )?lembr(?:a|e|ar)(?:-me)?(?: de| que)?|(?:eu )?(?:preciso|tenho que)(?: de)?|anot(?:a|e|ar)(?: ai)?(?: que| para| pra)?|cri(?:a|e|ar)(?: um)? cartao(?: para| pra| de)?|adicion(?:a|e|ar)) /;
// Palavras soltas que sobram no fim depois de tirar o prazo ("enviar a proposta para", "e").
const TRAILING_CONNECTOR = /[\s,]+(?:para|pra|na|no|de|do|da|com|e|as|a|ate)$/;

interface Found<T> {
  value: T;
  range: TextRange | null;
}

function rangeOf(match: RegExpMatchArray): TextRange {
  const start = match.index ?? 0;
  return [start, start + match[0].length];
}

function findPriority(plain: string): Found<Priority | null> {
  const match = plain.match(PRIORITY);
  const word = match?.[1] ?? match?.[2] ?? match?.[3];
  if (!match || !word) return { value: null, range: null };
  return { value: PRIORITY_BY_WORD[word] ?? null, range: rangeOf(match) };
}

// "na coluna Em andamento", "para a coluna Feito": só a coluna dita com o nome dela.
function findColumn(plain: string, columns: readonly DraftColumn[]): Found<string | null> {
  // Nomes mais longos primeiro: "Em andamento" antes de "Em".
  const byLength = [...columns].sort((a, b) => b.title.length - a.title.length);
  for (const column of byLength) {
    const name = toPlain(column.title.trim()).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const match = plain.match(
      new RegExp(`\\b(?:(?:na|para a|pra|pra a|em) )?coluna (?:de |do |da )?${name}\\b`),
    );
    if (match) return { value: column.id, range: rangeOf(match) };
  }
  return { value: null, range: null };
}

function cleanTitle(text: string): string {
  let title = text.replace(/^[\s,.;:!?"“”]+|[\s,.;:!?"“”]+$/g, '');
  let previous = '';
  while (previous !== title) {
    previous = title;
    const filler = toPlain(title).match(LEADING_FILLER);
    if (filler) title = title.slice(filler[0].length);
    title = title.replace(TRAILING_CONNECTOR, '').replace(/[\s,.;:!?]+$/, '');
  }
  return capitalize(title.trim());
}

export function interpretByRules(text: string, context: DraftContext): CardDraft {
  const spoken = text.trim();
  const plain = toPlain(spoken);
  const due = findDueDate(plain, context.now);
  const priority = findPriority(plain);
  const column = findColumn(plain, context.columns);
  const ranges = [...due.ranges, priority.range, column.range].filter(
    (range): range is TextRange => range !== null,
  );
  const title = cleanTitle(removeRanges(spoken, ranges)) || capitalize(spoken);

  return cardDraftSchema.parse({
    title,
    description: '',
    dueAt: due.dueAt?.toISOString() ?? null,
    priority: priority.value,
    columnId: column.value ?? context.columnId,
  });
}

export const ruleInterpreter: CardInterpreter = {
  interpret: async (text, context) => interpretByRules(text, context),
};
