import { and, asc, desc, eq, inArray, isNotNull, isNull, ne } from 'drizzle-orm';

import { type Database, db } from '@/db/client';
import { applyPlacement } from '@/db/ordering';
import { cards, columns } from '@/db/schema';
import {
  applyEnterEffects,
  type EnterEffects,
  NO_EFFECTS,
} from '@/features/automations/model/columnEffects';
import { parseRow, parseRows } from '@/db/validation';
import { createId } from '@/utils/id';
import { type Placement, positionAtEnd } from '@/utils/position';
import { nowIso } from '@/utils/time';

import { type Card, type CardSnapshot, cardSchema } from './card.schema';
import { copySnapshot, insertSnapshots, snapshotsOf } from './cardSnapshots';
import type { Priority } from './card.types';

export interface NewCardInput {
  columnId: string;
  title: string;
  description?: string;
  priority?: Priority | null;
  dueAt?: string | null;
  // Minutos antes do prazo (0 = na hora); null = sem lembrete.
  reminderMinutes?: number | null;
}

export type CardPatch = Partial<
  Pick<
    Card,
    | 'title'
    | 'description'
    | 'priority'
    | 'dueAt'
    | 'reminderMinutes'
    | 'completedAt'
    | 'archivedAt'
  >
>;

export interface CardRepository {
  // Cartões ativos (não arquivados) da coluna, em ordem.
  listByColumn(columnId: string): Promise<Card[]>;
  // Cartões arquivados dessas colunas, do arquivado mais recente para o mais antigo.
  listArchivedByColumns(columnIds: readonly string[]): Promise<Card[]>;
  getById(id: string): Promise<Card | null>;
  // Numa coluna de concluídos, o cartão já nasce concluído.
  create(input: NewCardInput): Promise<Card>;
  update(id: string, patch: CardPatch): Promise<void>;
  // Mesma coluna ou outra: o cartão fica entre previousId e nextId da coluna de destino. Ao trocar
  // de coluna, aplica as automações da coluna de destino (conclusão e checklist) e devolve o que
  // elas mudaram, para o "Desfazer".
  move(id: string, columnId: string, placement: Placement): Promise<EnterEffects>;
  // Volta o cartão a uma posição exata (usado pelo "Desfazer").
  moveToPosition(id: string, columnId: string, position: number): Promise<void>;
  // Exclui e devolve o retrato completo, para o "Desfazer".
  remove(id: string): Promise<CardSnapshot>;
  // Exclui vários numa transação só (seleção em lote) e devolve os retratos, na ordem dada.
  removeMany(ids: readonly string[]): Promise<CardSnapshot[]>;
  // Exclui todos os cartões da coluna (inclusive arquivados) e devolve os retratos, em ordem.
  removeByColumn(columnId: string): Promise<CardSnapshot[]>;
  // Copia os cartões ativos de uma coluna para outra (vazia), na mesma ordem, com etiquetas e
  // checklist ("Duplicar coluna"). Os anexos não vão junto: a foto continuaria sendo do original.
  // labelIdMap: etiquetas do original → as da cópia (ao copiar para outro quadro).
  copyToColumn(
    fromColumnId: string,
    toColumnId: string,
    labelIdMap?: ReadonlyMap<string, string>,
  ): Promise<void>;
  restore(snapshot: CardSnapshot): Promise<void>;
  // Recria vários cartões numa transação só (ex.: desfazer a exclusão de uma coluna).
  restoreAll(snapshots: readonly CardSnapshot[]): Promise<void>;
}

export function createCardRepository(database: Database = db): CardRepository {
  const siblingsOf = (columnId: string, excludeId?: string) =>
    database
      .select({ id: cards.id, position: cards.position })
      .from(cards)
      .where(
        excludeId
          ? and(eq(cards.columnId, columnId), ne(cards.id, excludeId))
          : eq(cards.columnId, columnId),
      )
      .orderBy(asc(cards.position))
      .all();

  return {
    async listByColumn(columnId) {
      const rows = database
        .select()
        .from(cards)
        .where(and(eq(cards.columnId, columnId), isNull(cards.archivedAt)))
        .orderBy(asc(cards.position))
        .all();
      return parseRows(cardSchema, rows, 'cards');
    },

    async listArchivedByColumns(columnIds) {
      if (columnIds.length === 0) return [];
      const rows = database
        .select()
        .from(cards)
        .where(and(inArray(cards.columnId, [...columnIds]), isNotNull(cards.archivedAt)))
        .orderBy(desc(cards.archivedAt))
        .all();
      return parseRows(cardSchema, rows, 'cards');
    },

    async getById(id) {
      const row = database.select().from(cards).where(eq(cards.id, id)).get();
      return row ? parseRow(cardSchema, row, 'cards') : null;
    },

    async create({
      columnId,
      title,
      description = '',
      priority = null,
      dueAt = null,
      reminderMinutes = null,
    }) {
      const now = nowIso();
      const column = database
        .select({ isDone: columns.isDone })
        .from(columns)
        .where(eq(columns.id, columnId))
        .get();
      const row = database
        .insert(cards)
        .values({
          id: createId(),
          columnId,
          title,
          description,
          priority,
          dueAt,
          reminderMinutes,
          completedAt: column?.isDone ? now : null,
          position: positionAtEnd(siblingsOf(columnId)),
          createdAt: now,
          updatedAt: now,
        })
        .returning()
        .get();
      return parseRow(cardSchema, row, 'cards');
    },

    async update(id, patch) {
      database
        .update(cards)
        .set({ ...patch, updatedAt: nowIso() })
        .where(eq(cards.id, id))
        .run();
    },

    async move(id, columnId, placement) {
      return database.transaction((tx) => {
        const before = tx
          .select({ columnId: cards.columnId, completedAt: cards.completedAt })
          .from(cards)
          .where(eq(cards.id, id))
          .get();
        const position = applyPlacement(
          siblingsOf(columnId, id),
          placement,
          (itemId, itemPosition) =>
            tx.update(cards).set({ position: itemPosition }).where(eq(cards.id, itemId)).run(),
        );
        const now = nowIso();
        tx.update(cards).set({ columnId, position, updatedAt: now }).where(eq(cards.id, id)).run();
        if (!before || before.columnId === columnId) return NO_EFFECTS;
        return applyEnterEffects(tx, id, before.completedAt, columnId, now);
      });
    },

    async moveToPosition(id, columnId, position) {
      database
        .update(cards)
        .set({ columnId, position, updatedAt: nowIso() })
        .where(eq(cards.id, id))
        .run();
    },

    async remove(id) {
      return database.transaction((tx) => {
        const card = tx.select().from(cards).where(eq(cards.id, id)).get();
        if (!card) throw new Error(`Cartão "${id}" não encontrado.`);
        const [snapshot] = snapshotsOf(tx, [card]);
        if (!snapshot) throw new Error(`Cartão "${id}" sem retrato.`);
        // Etiquetas, checklist e anexos saem junto (cascata).
        tx.delete(cards).where(eq(cards.id, id)).run();
        return snapshot;
      });
    },

    async removeMany(ids) {
      if (ids.length === 0) return [];
      return database.transaction((tx) => {
        const rows = tx
          .select()
          .from(cards)
          .where(inArray(cards.id, [...ids]))
          .all();
        const byId = new Map(rows.map((row) => [row.id, row]));
        const ordered = ids.flatMap((id) => byId.get(id) ?? []);
        const snapshots = snapshotsOf(tx, ordered);
        // Etiquetas, checklist e anexos saem junto (cascata).
        tx.delete(cards)
          .where(inArray(cards.id, [...ids]))
          .run();
        return snapshots;
      });
    },

    async removeByColumn(columnId) {
      return database.transaction((tx) => {
        // Todos, inclusive os arquivados: a exclusão da coluna levaria todos eles (cascata).
        const rows = tx
          .select()
          .from(cards)
          .where(eq(cards.columnId, columnId))
          .orderBy(asc(cards.position))
          .all();
        const snapshots = snapshotsOf(tx, rows);
        tx.delete(cards).where(eq(cards.columnId, columnId)).run();
        return snapshots;
      });
    },

    async copyToColumn(fromColumnId, toColumnId, labelIdMap) {
      database.transaction((tx) => {
        const now = nowIso();
        const rows = tx
          .select()
          .from(cards)
          .where(and(eq(cards.columnId, fromColumnId), isNull(cards.archivedAt)))
          .orderBy(asc(cards.position))
          .all();
        insertSnapshots(
          tx,
          snapshotsOf(tx, rows).map((snapshot) =>
            copySnapshot(snapshot, toColumnId, now, labelIdMap),
          ),
        );
      });
    },

    async restore(snapshot) {
      database.transaction((tx) => insertSnapshots(tx, [snapshot]));
    },

    async restoreAll(snapshots) {
      database.transaction((tx) => insertSnapshots(tx, snapshots));
    },
  };
}

export const cardRepository = createCardRepository();
