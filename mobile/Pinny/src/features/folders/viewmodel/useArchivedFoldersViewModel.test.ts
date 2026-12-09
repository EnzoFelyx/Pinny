import { act, renderHook, waitFor } from '@testing-library/react-native';

import { db } from '@/db/client';
import { snackbarStore } from '@/features/feedback/model/snackbarStore';
import { historyStore } from '@/features/history/model/historyStore';
import { openRoute } from '@/navigation/openRoute';
import { emitDataChange } from '@/test/dataChanges';
import { createTestRepositories } from '@/test/testRepositories';

import { archiveFolder } from '../model/folderArchive';
import { useArchivedFoldersViewModel } from './useArchivedFoldersViewModel';

jest.mock('@/navigation/openRoute', () => ({ openRoute: jest.fn() }));

const repositories = createTestRepositories(db);

// Pasta arquivada com um quadro (o banco do app é o mesmo em todos os testes do arquivo: cada
// teste confere só a pasta que criou).
async function seedArchivedFolder(title: string) {
  const folder = await repositories.folders.create({ title });
  const board = await repositories.boards.create(folder.id, 'Sprint');
  await archiveFolder(folder.id, repositories.folders);
  return { folderId: folder.id, boardId: board.id };
}

async function renderScreen() {
  const hook = await renderHook(() => useArchivedFoldersViewModel());
  await waitFor(() => expect(hook.result.current.isLoading).toBe(false));
  return hook;
}

describe('useArchivedFoldersViewModel', () => {
  test('shows the empty state when no folder is archived', async () => {
    const { result } = await renderScreen();

    expect(result.current.folders).toEqual([]);
    expect(result.current.emptyText).toBe(
      'Nenhuma pasta arquivada. Quando você arquivar uma, ela espera por você aqui.',
    );
  });

  test('lists the archived folders with all their boards', async () => {
    const { folderId } = await seedArchivedFolder('Viagem antiga');

    const { result } = await renderScreen();

    const folder = result.current.folders.find((item) => item.id === folderId);
    expect(folder?.boards.map((board) => board.title)).toEqual(['Sprint']);
    expect(result.current.emptyText).toBeNull();
  });

  test('unarchives a folder, offers undo and drops it from the list', async () => {
    const { folderId } = await seedArchivedFolder('Faculdade');
    const { result } = await renderScreen();

    await act(async () => result.current.folderActions.unarchive(folderId));
    await waitFor(() => expect(snackbarStore.getSnapshot()?.message).toBe('Pasta desarquivada'));
    await act(async () => emitDataChange());

    await waitFor(() =>
      expect(result.current.folders.some((item) => item.id === folderId)).toBe(false),
    );
    expect((await repositories.folders.getById(folderId))?.archivedAt).toBeNull();
    expect(historyStore.nextUndoName()).not.toBeNull();
  });

  test('asks before deleting an archived folder', async () => {
    const { folderId } = await seedArchivedFolder('Rascunhos');
    const { result } = await renderScreen();

    await act(async () => result.current.folderActions.delete(folderId));
    await waitFor(() => expect(result.current.deleteFolderRequest).not.toBeNull());
    await act(() => result.current.confirmDeleteFolder());

    expect(await repositories.folders.getById(folderId)).toBeNull();
  });

  test('opens a board of an archived folder in the read-only screen', async () => {
    const { boardId } = await seedArchivedFolder('Antigos');
    const { result } = await renderScreen();

    await act(async () => result.current.openBoard(boardId));

    expect(openRoute).toHaveBeenCalledWith({
      pathname: '/board/[boardId]/preview',
      params: { boardId },
    });
  });
});
