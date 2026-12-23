import { createBoardWithColumns, defaultBoardColumns } from '@/features/board/model/boardCreation';
import { boardRepository } from '@/features/board/model/boardRepository';
import { columnRepository } from '@/features/board/model/columnRepository';
import { labelRepository } from '@/features/board/model/labelRepository';
import { attachmentRepository } from '@/features/card/model/attachmentRepository';
import { cardRepository } from '@/features/card/model/cardRepository';
import { checklistRepository } from '@/features/card/model/checklistRepository';
import { folderRepository } from '@/features/folders/model/folderRepository';
import { ptBR } from '@/i18n/pt-BR';

import {
  SAMPLE_BOARD_TITLE,
  SAMPLE_COLUMNS,
  SAMPLE_FOLDER,
  SAMPLE_LABELS,
  SAMPLE_OTHER_FOLDERS,
  type SampleCard,
} from './sampleContent';
import { SAMPLE_PHOTO_PATH } from './samplePhoto';

const TODAY_HOURS_AHEAD = 3;
const LAST_HOUR = 23;
const LAST_MINUTE = 59;

// "Hoje" fica algumas horas à frente, sem virar o dia: o cartão nunca nasce atrasado.
export function sampleDueDate(due: SampleCard['due'], now: Date): string | null {
  if (!due) return null;
  const date = new Date(now);
  if (due === 'today') {
    const hour = Math.min(now.getHours() + TODAY_HOURS_AHEAD, LAST_HOUR);
    date.setHours(hour, hour === LAST_HOUR ? LAST_MINUTE : 0, 0, 0);
  } else {
    date.setDate(now.getDate() + due.days);
    date.setHours(due.hour, 0, 0, 0);
  }
  return date.toISOString();
}

async function createSampleCard(
  sample: SampleCard,
  columnId: string,
  labelIds: ReadonlyMap<string, string>,
  now: Date,
): Promise<void> {
  const card = await cardRepository.create({
    columnId,
    title: sample.title,
    description: sample.description,
    priority: sample.priority,
    dueAt: sampleDueDate(sample.due, now),
  });
  const labelId = labelIds.get(sample.label);
  if (labelId) await labelRepository.setForCard(card.id, [labelId]);
  for (const step of sample.steps ?? []) {
    const item = await checklistRepository.add(card.id, step.text);
    if (step.isDone) await checklistRepository.setDone(item.id, true);
  }
  if (sample.hasCover) {
    await attachmentRepository.add({
      cardId: card.id,
      uri: SAMPLE_PHOTO_PATH,
      thumbnailUri: SAMPLE_PHOTO_PATH,
      isCover: true,
    });
  }
}

// Primeira visita (ou depois de apagar tudo e recarregar): monta as pastas e o quadro de exemplo.
export async function seedDemo(now = new Date()): Promise<void> {
  const [active, archived] = await Promise.all([
    folderRepository.list(),
    folderRepository.listArchived(),
  ]);
  if (active.length + archived.length > 0) return;

  for (const { boards, ...folderInput } of SAMPLE_OTHER_FOLDERS) {
    const folder = await folderRepository.create(folderInput);
    for (const title of boards) {
      await createBoardWithColumns(
        folder.id,
        title,
        defaultBoardColumns(ptBR.folders.newBoard.defaultColumns),
        {
          boards: boardRepository,
          columns: columnRepository,
        },
      );
    }
  }

  // Por último: a Início lista a pasta usada mais recentemente primeiro.
  const folder = await folderRepository.create(SAMPLE_FOLDER);
  const board = await boardRepository.create(folder.id, SAMPLE_BOARD_TITLE);
  const labelIds = new Map<string, string>();
  for (const label of SAMPLE_LABELS) {
    labelIds.set(label.name, (await labelRepository.create(board.id, label)).id);
  }
  for (const sample of SAMPLE_COLUMNS) {
    const column = await columnRepository.create(board.id, sample.title, {
      isDone: sample.isDone ?? false,
    });
    for (const card of sample.cards) await createSampleCard(card, column.id, labelIds, now);
  }
}
