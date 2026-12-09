import { and, asc, count, desc, eq, isNotNull, isNull, ne, sql } from 'drizzle-orm';

import { type Database, db } from '@/db/client';
import { folders } from '@/db/schema';
import type { LabelColor } from '@/features/card/model/card.types';
import { applyPlacement } from '@/db/ordering';
import { parseRow, parseRows } from '@/db/validation';
import { createId } from '@/utils/id';
import { type Placement, positionAtEnd } from '@/utils/position';
import { nowIso } from '@/utils/time';

import { type Folder, type FolderIcon, folderSchema } from './folder.schema';

export interface NewFolderInput {
  title: string;
  icon?: FolderIcon;
  color?: LabelColor;
}

// Nome e aparência da pasta (folha "Personalizar pasta").
export interface FolderAppearance {
  title: string;
  icon: FolderIcon;
  color: LabelColor;
}

// Onde a pasta está: posição, fixação e arquivamento (o que o "Desfazer" do arquivar precisa).
export interface FolderPlacement {
  position: number;
  pinnedAt: string | null;
  archivedAt: string | null;
}

export interface FolderRepository {
  // Só as ativas: fixadas primeiro (da fixada mais recente para a mais antiga), depois as outras
  // da usada mais recentemente para a mais antiga (activityAt; decisão do autor, 2026-12-08).
  list(): Promise<Folder[]>;
  // Só as arquivadas, da arquivada mais recente para a mais antiga.
  listArchived(): Promise<Folder[]>;
  countArchived(): Promise<number>;
  getById(id: string): Promise<Folder | null>;
  create(input: NewFolderInput): Promise<Folder>;
  // Folha "Personalizar pasta": nome, ícone e cor de uma vez.
  customize(id: string, appearance: FolderAppearance): Promise<void>;
  // Marca a pasta como usada agora (ex.: um quadro dela foi aberto). As mudanças nos quadros,
  // colunas e cartões já marcam sozinhas, por gatilhos do banco.
  touch(id: string): Promise<void>;
  // Grava um último uso exato (o "Desfazer" devolve o de antes).
  setActivityAt(id: string, activityAt: string | null): Promise<void>;
  move(id: string, placement: Placement): Promise<void>;
  // Fixa no topo da Início (pinnedAt = agora) ou desafixa (null).
  setPinnedAt(id: string, pinnedAt: string | null): Promise<void>;
  countPinned(): Promise<number>;
  // Grava a posição, a fixação e o arquivamento de uma vez (arquivar, desarquivar e desfazer).
  setPlacement(id: string, placement: FolderPlacement): Promise<void>;
  // Apaga a pasta e, em cascata, tudo o que está dentro dela.
  remove(id: string): Promise<void>;
  // Recria a pasta com os mesmos dados (usado pelo "Desfazer").
  restore(folder: Folder): Promise<void>;
}

export function createFolderRepository(database: Database = db): FolderRepository {
  return {
    async list() {
      const rows = database
        .select()
        .from(folders)
        .where(isNull(folders.archivedAt))
        .orderBy(
          sql`${folders.pinnedAt} IS NULL`,
          desc(folders.pinnedAt),
          desc(sql`coalesce(${folders.activityAt}, ${folders.createdAt})`),
          // Empate (mesmo milissegundo): a criada por último primeiro.
          desc(folders.position),
        )
        .all();
      return parseRows(folderSchema, rows, 'folders');
    },

    async listArchived() {
      const rows = database
        .select()
        .from(folders)
        .where(isNotNull(folders.archivedAt))
        .orderBy(desc(folders.archivedAt))
        .all();
      return parseRows(folderSchema, rows, 'folders');
    },

    async countArchived() {
      const row = database
        .select({ total: count() })
        .from(folders)
        .where(isNotNull(folders.archivedAt))
        .get();
      return row?.total ?? 0;
    },

    async getById(id) {
      const row = database.select().from(folders).where(eq(folders.id, id)).get();
      return row ? parseRow(folderSchema, row, 'folders') : null;
    },

    async create({ title, icon = 'folder', color = 'lavender' }) {
      const siblings = database
        .select({ id: folders.id, position: folders.position })
        .from(folders)
        .orderBy(asc(folders.position))
        .all();
      const now = nowIso();
      const row = database
        .insert(folders)
        .values({
          id: createId(),
          title,
          icon,
          color,
          position: positionAtEnd(siblings),
          activityAt: now,
          createdAt: now,
          updatedAt: now,
        })
        .returning()
        .get();
      return parseRow(folderSchema, row, 'folders');
    },

    async customize(id, { title, icon, color }) {
      database
        .update(folders)
        .set({ title, icon, color, activityAt: nowIso(), updatedAt: nowIso() })
        .where(eq(folders.id, id))
        .run();
    },

    async touch(id) {
      database.update(folders).set({ activityAt: nowIso() }).where(eq(folders.id, id)).run();
    },

    async setActivityAt(id, activityAt) {
      database.update(folders).set({ activityAt }).where(eq(folders.id, id)).run();
    },

    async move(id, placement) {
      database.transaction((tx) => {
        const siblings = tx
          .select({ id: folders.id, position: folders.position })
          .from(folders)
          .where(ne(folders.id, id))
          .orderBy(asc(folders.position))
          .all();
        const position = applyPlacement(siblings, placement, (itemId, itemPosition) =>
          tx.update(folders).set({ position: itemPosition }).where(eq(folders.id, itemId)).run(),
        );
        tx.update(folders).set({ position, updatedAt: nowIso() }).where(eq(folders.id, id)).run();
      });
    },

    async setPinnedAt(id, pinnedAt) {
      database
        .update(folders)
        .set({ pinnedAt, updatedAt: nowIso() })
        .where(eq(folders.id, id))
        .run();
    },

    async countPinned() {
      const row = database
        .select({ total: count() })
        .from(folders)
        .where(and(isNotNull(folders.pinnedAt), isNull(folders.archivedAt)))
        .get();
      return row?.total ?? 0;
    },

    async setPlacement(id, { position, pinnedAt, archivedAt }) {
      database
        .update(folders)
        .set({ position, pinnedAt, archivedAt, updatedAt: nowIso() })
        .where(eq(folders.id, id))
        .run();
    },

    async remove(id) {
      database.delete(folders).where(eq(folders.id, id)).run();
    },

    async restore(folder) {
      database.insert(folders).values(folder).run();
    },
  };
}

export const folderRepository = createFolderRepository();
