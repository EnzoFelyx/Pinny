import { and, eq, inArray, isNotNull, isNull, lte } from 'drizzle-orm';

import { type Database, db } from '@/db/client';
import { boards, cards, columns, folders } from '@/db/schema';
import type { Transaction } from '@/features/card/model/cardSnapshots';
import { nowIso } from '@/utils/time';

import { activeArchiveDays, archiveCutoff, isValidArchiveDays } from './columnAutomation';

// Automações das colunas (etapa 11): gravar as escolhas da tela "Automações" e arquivar os
// concluídos que passaram do prazo da regra.
export interface AutomationRepository {
  // Liga ou desliga a coluna "de concluídos". Os cartões que já estão nela passam a contar como
  // concluídos (ou deixam de contar), inclusive os arquivados.
  setDone(columnId: string, isDone: boolean): Promise<void>;
  setAutoCheckChecklist(columnId: string, isEnabled: boolean): Promise<void>;
  // null desliga a regra; os dias vão de ARCHIVE_AFTER_DAYS_MIN a ARCHIVE_AFTER_DAYS_MAX.
  setArchiveAfterDays(columnId: string, days: number | null): Promise<void>;
  // Arquiva os concluídos das colunas com a regra ligada que passaram dos N dias. Devolve quantos.
  archiveExpired(now: Date): Promise<number>;
}

// Arquivar pela automação não é uso da pasta: a pasta não sobe na Início (os gatilhos do SQLite
// da migração 0010 marcariam qualquer mudança de cartão como uso). Guarda a marca e a devolve.
function keepingFolderActivity(tx: Transaction, columnIds: readonly string[], write: () => void) {
  const marks = tx
    .selectDistinct({ id: folders.id, activityAt: folders.activityAt })
    .from(columns)
    .innerJoin(boards, eq(boards.id, columns.boardId))
    .innerJoin(folders, eq(folders.id, boards.folderId))
    .where(inArray(columns.id, [...columnIds]))
    .all();
  write();
  for (const mark of marks) {
    tx.update(folders).set({ activityAt: mark.activityAt }).where(eq(folders.id, mark.id)).run();
  }
}

export function createAutomationRepository(database: Database = db): AutomationRepository {
  return {
    async setDone(columnId, isDone) {
      database.transaction((tx) => {
        const now = nowIso();
        tx.update(columns).set({ isDone, updatedAt: now }).where(eq(columns.id, columnId)).run();
        tx.update(cards)
          .set({ completedAt: isDone ? now : null })
          .where(
            and(
              eq(cards.columnId, columnId),
              isDone ? isNull(cards.completedAt) : isNotNull(cards.completedAt),
            ),
          )
          .run();
      });
    },

    async setAutoCheckChecklist(columnId, isEnabled) {
      database
        .update(columns)
        .set({ autoCheckChecklist: isEnabled, updatedAt: nowIso() })
        .where(eq(columns.id, columnId))
        .run();
    },

    async setArchiveAfterDays(columnId, days) {
      if (days !== null && !isValidArchiveDays(days)) {
        throw new Error(`Intervalo inválido para arquivar: ${days} dias.`);
      }
      database
        .update(columns)
        .set({ archiveAfterDays: days, updatedAt: nowIso() })
        .where(eq(columns.id, columnId))
        .run();
    },

    async archiveExpired(now) {
      const rules = database
        .select({
          id: columns.id,
          isDone: columns.isDone,
          autoCheckChecklist: columns.autoCheckChecklist,
          archiveAfterDays: columns.archiveAfterDays,
        })
        .from(columns)
        .where(and(eq(columns.isDone, true), isNotNull(columns.archiveAfterDays)))
        .all();
      if (rules.length === 0) return 0;

      return database.transaction((tx) => {
        const expired = rules.flatMap((rule) => {
          const days = activeArchiveDays(rule);
          if (days === null) return [];
          return tx
            .select({ id: cards.id })
            .from(cards)
            .where(
              and(
                eq(cards.columnId, rule.id),
                isNull(cards.archivedAt),
                lte(cards.completedAt, archiveCutoff(days, now)),
              ),
            )
            .all()
            .map((card) => card.id);
        });
        if (expired.length === 0) return 0;
        const archivedAt = now.toISOString();
        keepingFolderActivity(
          tx,
          rules.map((rule) => rule.id),
          () => {
            tx.update(cards).set({ archivedAt }).where(inArray(cards.id, expired)).run();
          },
        );
        return expired.length;
      });
    },
  };
}

export const automationRepository = createAutomationRepository();
