import type { Board } from '@/features/board/model/board.schema';
import { type BoardRepository, boardRepository } from '@/features/board/model/boardRepository';
import { normalizeForSearch } from '@/utils/text';

import type { Folder } from './folder.schema';
import { type FolderRepository, folderRepository } from './folderRepository';

export interface FolderWithBoards {
  folder: Folder;
  boards: Board[];
}

interface HomeRepositories {
  folders: FolderRepository;
  boards: BoardRepository;
}

const defaultRepositories: HomeRepositories = {
  folders: folderRepository,
  boards: boardRepository,
};

async function withBoards(
  folders: readonly Folder[],
  repositories: HomeRepositories,
): Promise<FolderWithBoards[]> {
  return Promise.all(
    folders.map(async (folder) => ({
      folder,
      boards: await repositories.boards.listByFolder(folder.id),
    })),
  );
}

// Pastas ativas (Início e busca).
export async function loadFoldersWithBoards(
  repositories: HomeRepositories = defaultRepositories,
): Promise<FolderWithBoards[]> {
  return withBoards(await repositories.folders.list(), repositories);
}

// Pastas arquivadas (tela "Pastas arquivadas"), da arquivada mais recente para a mais antiga.
export async function loadArchivedFoldersWithBoards(
  repositories: HomeRepositories = defaultRepositories,
): Promise<FolderWithBoards[]> {
  return withBoards(await repositories.folders.listArchived(), repositories);
}

// Busca da tela Início: a pasta aparece se o nome dela bate (com todos os quadros)
// ou se algum quadro bate (só com esses quadros). Sem diferenciar acentos.
export function filterFoldersByQuery(
  items: readonly FolderWithBoards[],
  query: string,
): FolderWithBoards[] {
  const term = normalizeForSearch(query);
  if (!term) return [...items];

  return items.flatMap((item) => {
    if (normalizeForSearch(item.folder.title).includes(term)) return [item];
    const boards = item.boards.filter((board) => normalizeForSearch(board.title).includes(term));
    return boards.length > 0 ? [{ folder: item.folder, boards }] : [];
  });
}
