import { DEFAULT_REMINDER_MINUTES } from '@/constants/limits';
import type { Priority } from '@/features/card/model/card.types';
import { formatDueDate, reminderLine } from '@/features/card/viewmodel/dueDateText';

import type { CardDraft, DraftColumn } from '../model/cardDraft';

export interface VoicePreview {
  title: string;
  description: string;
  priority: Priority | null;
  // "Hoje, 18 mai · 10:00"; null = sem prazo.
  dueText: string | null;
  // "Em andamento · Lembrete às 09:45".
  details: string;
}

// A prévia do cartão que a fala preencheu, como no Figma "Voz · Agendamento com IA".
export function toVoicePreview(
  draft: CardDraft,
  columns: readonly DraftColumn[],
  now: Date,
): VoicePreview {
  const due = draft.dueAt ? new Date(draft.dueAt) : null;
  const column = columns.find((item) => item.id === draft.columnId)?.title;
  const reminder = due ? reminderLine(due, DEFAULT_REMINDER_MINUTES) : null;
  return {
    title: draft.title,
    description: draft.description,
    priority: draft.priority,
    dueText: due ? formatDueDate(due, now) : null,
    details: [column, reminder].filter(Boolean).join(' · '),
  };
}
