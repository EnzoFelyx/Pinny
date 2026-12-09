import { and, eq, isNotNull, isNull } from 'drizzle-orm';
import { z } from 'zod';

import { type Database, db } from '@/db/client';
import { boards, calendarEvents, cards, columns, folders } from '@/db/schema';
import { parseRows } from '@/db/validation';

import type { CalendarCandidate, SyncedEvent } from './calendarEventPlan';

const candidateSchema = z.object({
  cardId: z.string(),
  title: z.string(),
  dueAt: z.string(),
  completedAt: z.string().nullable(),
  boardTitle: z.string(),
  columnTitle: z.string(),
});

const syncedSchema = z.object({
  cardId: z.string(),
  eventId: z.string(),
  fingerprint: z.string(),
});

export interface CalendarSyncRepository {
  // Cartões com prazo que devem estar no calendário (sem arquivados e sem pastas arquivadas).
  listCandidates(): Promise<CalendarCandidate[]>;
  listSynced(): Promise<SyncedEvent[]>;
  saveSynced(event: SyncedEvent): Promise<void>;
  removeSynced(cardId: string): Promise<void>;
  // Esquece todos os eventos (o calendário "Pinny" foi apagado ou recriado).
  clearSynced(): Promise<void>;
}

export function createCalendarSyncRepository(database: Database = db): CalendarSyncRepository {
  return {
    async listCandidates() {
      const rows = database
        .select({
          cardId: cards.id,
          title: cards.title,
          dueAt: cards.dueAt,
          completedAt: cards.completedAt,
          boardTitle: boards.title,
          columnTitle: columns.title,
        })
        .from(cards)
        .innerJoin(columns, eq(cards.columnId, columns.id))
        .innerJoin(boards, eq(columns.boardId, boards.id))
        .innerJoin(folders, eq(boards.folderId, folders.id))
        .where(and(isNotNull(cards.dueAt), isNull(cards.archivedAt), isNull(folders.archivedAt)))
        .all();
      return parseRows(candidateSchema, rows, 'calendar candidates').map(
        ({ completedAt, ...candidate }) => ({ ...candidate, isDone: completedAt !== null }),
      );
    },

    async listSynced() {
      return parseRows(
        syncedSchema,
        database.select().from(calendarEvents).all(),
        'calendar_events',
      );
    },

    async saveSynced(event) {
      database
        .insert(calendarEvents)
        .values(event)
        .onConflictDoUpdate({
          target: calendarEvents.cardId,
          set: { eventId: event.eventId, fingerprint: event.fingerprint },
        })
        .run();
    },

    async removeSynced(cardId) {
      database.delete(calendarEvents).where(eq(calendarEvents.cardId, cardId)).run();
    },

    async clearSynced() {
      database.delete(calendarEvents).run();
    },
  };
}

export const calendarSyncRepository = createCalendarSyncRepository();
