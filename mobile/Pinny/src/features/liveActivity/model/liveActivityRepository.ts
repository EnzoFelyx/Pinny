import { and, eq, inArray, isNotNull, isNull } from 'drizzle-orm';
import { z } from 'zod';

import { type Database, db } from '@/db/client';
import { boards, cards, checklistItems, columns, folders } from '@/db/schema';
import { parseRows } from '@/db/validation';

import type { LiveActivityCandidate } from './liveActivityPlan';

const candidateSchema = z.object({
  cardId: z.string(),
  title: z.string(),
  dueAt: z.string(),
  completedAt: z.string().nullable(),
  columnTitle: z.string(),
});

const checklistSchema = z.object({ cardId: z.string(), isDone: z.boolean() });

export interface LiveActivityRepository {
  // Cartões com prazo, fora os arquivados e os de pastas arquivadas (como nos lembretes), com o
  // andamento do checklist. Concluídos vêm junto: quem decide é o plano.
  listCandidates(): Promise<LiveActivityCandidate[]>;
}

export function createLiveActivityRepository(database: Database = db): LiveActivityRepository {
  return {
    async listCandidates() {
      const rows = parseRows(
        candidateSchema,
        database
          .select({
            cardId: cards.id,
            title: cards.title,
            dueAt: cards.dueAt,
            completedAt: cards.completedAt,
            columnTitle: columns.title,
          })
          .from(cards)
          .innerJoin(columns, eq(cards.columnId, columns.id))
          .innerJoin(boards, eq(columns.boardId, boards.id))
          .innerJoin(folders, eq(boards.folderId, folders.id))
          .where(and(isNotNull(cards.dueAt), isNull(cards.archivedAt), isNull(folders.archivedAt)))
          .all(),
        'live activity candidates',
      );
      if (rows.length === 0) return [];

      // Uma consulta só para todos os checklists, e não uma por cartão.
      const items = parseRows(
        checklistSchema,
        database
          .select({ cardId: checklistItems.cardId, isDone: checklistItems.isDone })
          .from(checklistItems)
          .where(
            inArray(
              checklistItems.cardId,
              rows.map((row) => row.cardId),
            ),
          )
          .all(),
        'live activity checklist',
      );
      const progress = new Map<string, { done: number; total: number }>();
      for (const item of items) {
        const current = progress.get(item.cardId) ?? { done: 0, total: 0 };
        progress.set(item.cardId, {
          done: current.done + (item.isDone ? 1 : 0),
          total: current.total + 1,
        });
      }
      return rows.map((row) => ({
        ...row,
        checklistDone: progress.get(row.cardId)?.done ?? 0,
        checklistTotal: progress.get(row.cardId)?.total ?? 0,
      }));
    },
  };
}

export const liveActivityRepository = createLiveActivityRepository();
