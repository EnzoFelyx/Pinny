import { getDeadlineStatus } from '@/features/card/model/deadline';
import { ptBR } from '@/i18n/pt-BR';
import { formatClockTime, formatShortDate, relativeDayOf } from '@/utils/date';

import type { LiveActivityPayload } from '@/modules/live-activity';

const text = ptBR.liveActivity;

// Cartão que pode virar Live Activity: ativo (não arquivado, fora de pasta arquivada), com prazo.
export interface LiveActivityCandidate {
  cardId: string;
  title: string;
  dueAt: string;
  completedAt: string | null;
  columnTitle: string;
  checklistDone: number;
  checklistTotal: number;
}

export type LiveActivityContent = LiveActivityPayload;

// "Hoje, 10:00", "Amanhã, 10:00" ou "22 mai, 10:00".
export function liveActivityWhen(due: Date, now: Date): string {
  const time = formatClockTime(due);
  const relative = relativeDayOf(due, now);
  if (relative === 'today') return text.today(time);
  if (relative === 'tomorrow') return text.tomorrow(time);
  return text.on(formatShortDate(due), time);
}

// O cartão da Live Activity: o de prazo mais próximo entre os que o chip de prazo marca como
// "Em breve" (o mesmo critério, getDeadlineStatus). Concluído, vencido ou com prazo distante não
// entram. null = nenhuma Live Activity.
export function planLiveActivity(
  candidates: readonly LiveActivityCandidate[],
  now: Date,
): LiveActivityContent | null {
  const soonest = candidates
    .filter((candidate) => getDeadlineStatus(candidate, now) === 'soon')
    .sort((a, b) => Date.parse(a.dueAt) - Date.parse(b.dueAt))[0];
  if (!soonest) return null;

  const due = new Date(soonest.dueAt);
  return {
    cardId: soonest.cardId,
    appName: ptBR.appName,
    title: soonest.title,
    subtitle: text.subtitle(liveActivityWhen(due, now), soonest.columnTitle),
    dueAtMs: due.getTime(),
    checklistDone: soonest.checklistDone,
    checklistTotal: soonest.checklistTotal,
    checklistLabel:
      soonest.checklistTotal > 0
        ? text.checklist(soonest.checklistDone, soonest.checklistTotal)
        : '',
    remainingLabel: text.remaining,
    overdueLabel: text.overdue,
  };
}
