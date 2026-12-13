import { createAutomationRepository } from '@/features/automations/model/automationRepository';
import { createBoardRepository } from '@/features/board/model/boardRepository';
import { createColumnRepository } from '@/features/board/model/columnRepository';
import { createLabelRepository } from '@/features/board/model/labelRepository';
import { createCardRepository } from '@/features/card/model/cardRepository';
import { createAttachmentRepository } from '@/features/card/model/attachmentRepository';
import { createChecklistRepository } from '@/features/card/model/checklistRepository';
import { createFolderRepository } from '@/features/folders/model/folderRepository';
import { createPreferencesRepository } from '@/features/settings/model/preferencesRepository';
import { createTemplateRepository } from '@/features/templates/model/templateRepository';

import type { Database } from '@/db/client';

import { createTestDatabase } from './testDatabase';

// Todos os repositórios sobre o mesmo banco em memória, novo e vazio a cada chamada. Testes de
// ViewModel passam o banco do app (o `db` de '@/db/client', também em memória no Jest), para
// semear os dados que a tela vai ler.
export function createTestRepositories(database: Database = createTestDatabase()) {
  return {
    database,
    folders: createFolderRepository(database),
    boards: createBoardRepository(database),
    columns: createColumnRepository(database),
    cards: createCardRepository(database),
    labels: createLabelRepository(database),
    checklist: createChecklistRepository(database),
    attachments: createAttachmentRepository(database),
    preferences: createPreferencesRepository(database),
    templates: createTemplateRepository(database),
    automations: createAutomationRepository(database),
  };
}

export type TestRepositories = ReturnType<typeof createTestRepositories>;

// Pasta "Pessoal" com o quadro "Semana" e as colunas "Pendentes" e "Concluídas" (vazias).
export async function seedBoard(repositories: TestRepositories) {
  const folder = await repositories.folders.create({ title: 'Pessoal' });
  const board = await repositories.boards.create(folder.id, 'Semana');
  const todo = await repositories.columns.create(board.id, 'Pendentes');
  const done = await repositories.columns.create(board.id, 'Concluídas');
  return { folder, board, todo, done };
}

// Cria os cartões na coluna, na ordem dos títulos, e devolve os ids.
export async function seedCards(
  repositories: TestRepositories,
  columnId: string,
  titles: readonly string[],
): Promise<string[]> {
  const ids: string[] = [];
  for (const title of titles) {
    ids.push((await repositories.cards.create({ columnId, title })).id);
  }
  return ids;
}

// Títulos dos cartões ativos da coluna, na ordem (o que o usuário vê no quadro).
export async function titlesIn(
  repositories: TestRepositories,
  columnId: string,
): Promise<string[]> {
  return (await repositories.cards.listByColumn(columnId)).map((card) => card.title);
}
