import { and, eq, isNotNull, isNull } from 'drizzle-orm';
import { z } from 'zod';

import { type Database, db } from '@/db/client';
import { boards, cards, columns, folders } from '@/db/schema';
import { parseRows } from '@/db/validation';

import type { ReminderCandidate } from './reminderPlan';

const candidateSchema = z.object({
  cardId: z.string(),
  title: z.string(),
  dueAt: z.string(),
  reminderMinutes: z.number().int().min(0),
  boardTitle: z.string(),
});

export interface ReminderRepository {
  // Cartões com prazo e lembrete que ainda podem tocar: não arquivados, não concluídos e fora de
  // pastas arquivadas (decisão do autor, 2026-12-01).
  listCandidates(): Promise<ReminderCandidate[]>;
}

export function createReminderRepository(database: Database = db): ReminderRepository {
  return {
    async listCandidates() {
      const rows = database
        .select({
          cardId: cards.id,
          title: cards.title,
          dueAt: cards.dueAt,
          reminderMinutes: cards.reminderMinutes,
          boardTitle: boards.title,
        })
        .from(cards)
        .innerJoin(columns, eq(cards.columnId, columns.id))
        .innerJoin(boards, eq(columns.boardId, boards.id))
        .innerJoin(folders, eq(boards.folderId, folders.id))
        .where(
          and(
            isNotNull(cards.dueAt),
            isNotNull(cards.reminderMinutes),
            isNull(cards.archivedAt),
            isNull(cards.completedAt),
            isNull(folders.archivedAt),
          ),
        )
        .all();
      return parseRows(candidateSchema, rows, 'reminders');
    },
  };
}

export const reminderRepository = createReminderRepository();
