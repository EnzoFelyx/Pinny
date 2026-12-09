import { CALENDAR_EVENT_MINUTES } from '@/constants/limits';
import { ptBR } from '@/i18n/pt-BR';

const MINUTE_MS = 60 * 1000;

// Cartão que deve ter evento no calendário do iPhone: com prazo, não arquivado e fora de pasta
// arquivada. Concluídos continuam lá (decisão do autor, 2026-12-04), com "Concluído" na nota.
export interface CalendarCandidate {
  cardId: string;
  title: string;
  dueAt: string;
  isDone: boolean;
  boardTitle: string;
  columnTitle: string;
}

// Evento que deveria existir para o cartão.
export interface PlannedEvent {
  cardId: string;
  title: string;
  startDate: Date;
  endDate: Date;
  notes: string;
  fingerprint: string;
}

// Evento que o Pinny já criou (tabela calendar_events).
export interface SyncedEvent {
  cardId: string;
  eventId: string;
  fingerprint: string;
}

export interface EventChanges {
  create: PlannedEvent[];
  update: { eventId: string; event: PlannedEvent }[];
  remove: SyncedEvent[];
}

export function planEvents(candidates: readonly CalendarCandidate[]): PlannedEvent[] {
  return candidates.flatMap((candidate) => {
    const startDate = new Date(candidate.dueAt);
    if (Number.isNaN(startDate.getTime())) return [];
    const endDate = new Date(startDate.getTime() + CALENDAR_EVENT_MINUTES * MINUTE_MS);
    const notes = ptBR.calendarSync.eventNotes(
      candidate.boardTitle,
      candidate.columnTitle,
      candidate.isDone,
    );
    return [
      {
        cardId: candidate.cardId,
        title: candidate.title,
        startDate,
        endDate,
        notes,
        fingerprint: `${startDate.toISOString()}|${candidate.title}|${notes}`,
      },
    ];
  });
}

// O que mudar no calendário: criar os eventos novos, atualizar os que mudaram e apagar os de
// cartões que não devem mais aparecer (apagados, arquivados, sem prazo, pasta arquivada).
export function diffEvents(
  planned: readonly PlannedEvent[],
  synced: readonly SyncedEvent[],
): EventChanges {
  const syncedByCard = new Map(synced.map((event) => [event.cardId, event]));
  const plannedIds = new Set(planned.map((event) => event.cardId));
  const create: PlannedEvent[] = [];
  const update: EventChanges['update'] = [];
  for (const event of planned) {
    const existing = syncedByCard.get(event.cardId);
    if (!existing) create.push(event);
    else if (existing.fingerprint !== event.fingerprint) {
      update.push({ eventId: existing.eventId, event });
    }
  }
  const remove = synced.filter((event) => !plannedIds.has(event.cardId));
  return { create, update, remove };
}
