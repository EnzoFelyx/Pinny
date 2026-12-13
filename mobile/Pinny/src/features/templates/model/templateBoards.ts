import { automationOf } from '@/features/automations/model/columnAutomation';
import type { Board } from '@/features/board/model/board.schema';
import type { BoardRepository } from '@/features/board/model/boardRepository';
import type { ColumnRepository } from '@/features/board/model/columnRepository';
import type { LabelRepository } from '@/features/board/model/labelRepository';
import type { CardRepository } from '@/features/card/model/cardRepository';
import type { ChecklistRepository } from '@/features/card/model/checklistRepository';

import type { SavedTemplate, TemplateCard, TemplateContent } from './template.types';
import type { TemplateRepository } from './templateRepository';

export interface TemplateBoardRepositories {
  boards: BoardRepository;
  columns: ColumnRepository;
  cards: CardRepository;
  labels: LabelRepository;
  checklist: ChecklistRepository;
}

// "Usar este modelo": cria o quadro no fim da pasta com as etiquetas e as colunas do modelo, e os
// cartões de cada coluna na ordem (com a descrição, a prioridade, as etiquetas e os passos do
// checklist desmarcados) e as automações de cada coluna.
export async function createBoardFromTemplate(
  folderId: string,
  title: string,
  content: TemplateContent,
  { boards, columns, cards, labels, checklist }: TemplateBoardRepositories,
): Promise<Board> {
  const board = await boards.create(folderId, title);
  const labelIds = new Map<string, string>();
  for (const label of content.labels) {
    const created = await labels.create(board.id, { name: label.name, color: label.color });
    labelIds.set(label.name, created.id);
  }
  for (const column of content.columns) {
    const created = await columns.create(board.id, column.title, automationOf(column));
    for (const card of column.cards) {
      const { id } = await cards.create({
        columnId: created.id,
        title: card.title,
        description: card.description,
        priority: card.priority,
      });
      const cardLabelIds = card.labels.flatMap((name) => labelIds.get(name) ?? []);
      if (cardLabelIds.length > 0) await labels.setForCard(id, cardLabelIds);
      for (const step of card.checklist) await checklist.add(id, step);
    }
  }
  return board;
}

interface SaveTemplateRepositories {
  columns: ColumnRepository;
  cards: CardRepository;
  labels: LabelRepository;
  checklist: ChecklistRepository;
  templates: TemplateRepository;
}

interface SaveTemplateOptions {
  // "Incluir os cartões" da folha: leva os cartões ativos (sem os arquivados).
  includeCards: boolean;
}

type CardSource = Pick<SaveTemplateRepositories, 'cards' | 'labels' | 'checklist'>;

// Os cartões ativos de uma coluna como cartões de modelo: sem prazo, fotos nem o estado dos passos.
async function columnCards(
  columnId: string,
  { cards, labels, checklist }: CardSource,
): Promise<TemplateCard[]> {
  const columnCardList = await cards.listByColumn(columnId);
  const cardLabels = await labels.listByCards(columnCardList.map((card) => card.id));
  return Promise.all(
    columnCardList.map(async (card) => ({
      title: card.title,
      description: card.description,
      priority: card.priority,
      labels: (cardLabels[card.id] ?? []).map((label) => label.name),
      checklist: (await checklist.listByCard(card.id)).map((item) => item.text),
    })),
  );
}

// "Salvar como modelo": guarda as colunas, na ordem e com as automações, e as etiquetas do quadro e, com
// includeCards, os cartões ativos de cada coluna. null = o quadro não tem colunas (nada para
// guardar).
export async function saveBoardAsTemplate(
  boardId: string,
  title: string,
  { includeCards }: SaveTemplateOptions,
  repositories: SaveTemplateRepositories,
): Promise<SavedTemplate | null> {
  const { columns, labels, templates } = repositories;
  const [boardColumns, boardLabels] = await Promise.all([
    columns.listByBoard(boardId),
    labels.listByBoard(boardId),
  ]);
  if (boardColumns.length === 0) return null;
  const templateColumns = await Promise.all(
    boardColumns.map(async (column) => ({
      title: column.title,
      ...automationOf(column),
      cards: includeCards ? await columnCards(column.id, repositories) : [],
    })),
  );
  return templates.create(title, {
    columns: templateColumns,
    labels: boardLabels.map((label) => ({ name: label.name, color: label.color })),
  });
}

// Quantos cartões ativos o quadro tem: a contagem da linha "Incluir os cartões".
export async function countBoardCards(
  boardId: string,
  { columns, cards }: Pick<SaveTemplateRepositories, 'columns' | 'cards'>,
): Promise<number> {
  const boardColumns = await columns.listByBoard(boardId);
  const counts = await Promise.all(
    boardColumns.map(async (column) => (await cards.listByColumn(column.id)).length),
  );
  return counts.reduce((total, count) => total + count, 0);
}
