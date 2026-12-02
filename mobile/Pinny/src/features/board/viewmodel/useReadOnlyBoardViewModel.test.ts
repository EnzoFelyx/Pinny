import { act, renderHook, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';

import { db } from '@/db/client';
import { archiveFolder } from '@/features/folders/model/folderArchive';
import { emitDataChange } from '@/test/dataChanges';
import { createTestRepositories, seedBoard, seedCards } from '@/test/testRepositories';

import { useReadOnlyBoardViewModel } from './useReadOnlyBoardViewModel';

const repositories = createTestRepositories(db);

// Quadro "Semana" com dois cartões em "Pendentes", numa pasta arquivada.
async function seedArchivedBoard() {
  const { folder, board, todo } = await seedBoard(repositories);
  await seedCards(repositories, todo.id, ['Mercado', 'Academia']);
  await archiveFolder(folder.id, repositories.folders);
  return { folderId: folder.id, boardId: board.id };
}

async function renderBoard(boardId: string) {
  const hook = await renderHook(() => useReadOnlyBoardViewModel(boardId));
  await waitFor(() => expect(hook.result.current.isLoading).toBe(false));
  return hook;
}

beforeEach(() => {
  jest.mocked(router.back).mockClear();
  jest.mocked(router.replace).mockClear();
});

describe('useReadOnlyBoardViewModel', () => {
  test('shows the columns and cards of a board in an archived folder', async () => {
    const { boardId } = await seedArchivedBoard();

    const { result } = await renderBoard(boardId);

    expect(result.current.title).toBe('Semana');
    expect(result.current.subtitle).toBe('Pessoal · pasta arquivada');
    expect(result.current.columns.map((column) => column.title)).toEqual([
      'Pendentes',
      'Concluídas',
    ]);
    expect(result.current.columns[0]?.cards.map((card) => card.title)).toEqual([
      'Mercado',
      'Academia',
    ]);
  });

  test('unarchiving the folder swaps to the editable board', async () => {
    const { boardId, folderId } = await seedArchivedBoard();
    const { result } = await renderBoard(boardId);

    await act(async () => result.current.unarchiveFolder());
    await waitFor(async () =>
      expect((await repositories.folders.getById(folderId))?.archivedAt).toBeNull(),
    );
    await act(async () => emitDataChange());

    await waitFor(() =>
      expect(router.replace).toHaveBeenCalledWith({
        pathname: '/board/[boardId]',
        params: { boardId },
      }),
    );
  });

  test('goes back when the board no longer exists', async () => {
    const { boardId } = await seedArchivedBoard();
    await renderBoard(boardId);

    await repositories.boards.remove(boardId);
    await act(async () => emitDataChange());

    await waitFor(() => expect(router.back).toHaveBeenCalled());
  });
});
