import { and, asc, eq, gte, isNull, lt } from 'drizzle-orm';
import { z } from 'zod';

import { type Database, db } from '@/db/client';
import { boards, cards, columns, folders, PRIORITIES } from '@/db/schema';
import { parseRows } from '@/db/validation';
import type { ChecklistProgress } from '@/features/card/model/checklistRepository';

import type { DateRange } from './agendaCalendar';

const agendaRowSchema = z.object({
  id: z.string(),
  title: z.string(),
  dueAt: z.string(),
  completedAt: z.string().nullable(),
  priority: z.enum(PRIORITIES).nullable(),
  columnTitle: z.string(),
  boardTitle: z.string(),
});

// Cartão com prazo, do jeito que a Agenda mostra: onde ele está e o checklist.
export type AgendaRow = z.infer<typeof agendaRowSchema>;
export interface AgendaCard extends AgendaRow {
  checklist: ChecklistProgress | null;
}

export interface AgendaRepository {
  // Cartões com prazo no intervalo, do mais cedo para o mais tarde. Ficam de fora os arquivados e
  // os de pastas arquivadas (arquivada some de tudo o que é ativo).
  listDueBetween(range: DateRange): Promise<AgendaRow[]>;
}

export function createAgendaRepository(database: Database = db): AgendaRepository {
  return {
    async listDueBetween({ start, end }) {
      const rows = database
        .select({
          id: cards.id,
          title: cards.title,
          dueAt: cards.dueAt,
          completedAt: cards.completedAt,
          priority: cards.priority,
          columnTitle: columns.title,
          boardTitle: boards.title,
        })
        .from(cards)
        .innerJoin(columns, eq(cards.columnId, columns.id))
        .innerJoin(boards, eq(columns.boardId, boards.id))
        .innerJoin(folders, eq(boards.folderId, folders.id))
        .where(
          and(
            // Datas em ISO UTC: a ordem do texto é a ordem do tempo.
            gte(cards.dueAt, start.toISOString()),
            lt(cards.dueAt, end.toISOString()),
            isNull(cards.archivedAt),
            isNull(folders.archivedAt),
          ),
        )
        .orderBy(asc(cards.dueAt))
        .all();
      return parseRows(agendaRowSchema, rows, 'agenda');
    },
  };
}

export const agendaRepository = createAgendaRepository();
