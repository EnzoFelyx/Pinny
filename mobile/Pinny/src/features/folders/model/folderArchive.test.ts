import { PINNED_FOLDERS_LIMIT } from '@/constants/limits';
import { applyUndo } from '@/features/history/model/applyUndo';
import { createTestRepositories, type TestRepositories } from '@/test/testRepositories';

import { archiveFolder, restoreFolderPlace, unarchiveFolder } from './folderArchive';
import { loadArchivedFoldersWithBoards, loadFoldersWithBoards } from './homeData';

let repositories: TestRepositories;

beforeEach(() => {
  repositories = createTestRepositories();
});

const PINNED_AT = '2026-05-01T10:00:00.000Z';

async function createFolders(titles: readonly string[]) {
  const folders = [];
  for (const title of titles) folders.push(await repositories.folders.create({ title }));
  return folders;
}

async function activeTitles(): Promise<string[]> {
  return (await repositories.folders.list()).map((folder) => folder.title);
}

async function fillPinnedFolders() {
  const folders = await createFolders(
    Array.from({ length: PINNED_FOLDERS_LIMIT }, (_, index) => `Fixada ${index + 1}`),
  );
  for (const folder of folders) await repositories.folders.setPinnedAt(folder.id, PINNED_AT);
}

describe('archiveFolder', () => {
  test('takes the folder out of the active list and into the archived one', async () => {
    const [work] = await createFolders(['Trabalho', 'Pessoal']);
    await repositories.boards.create(work!.id, 'Sprint');

    await archiveFolder(work!.id, repositories.folders);

    expect(await activeTitles()).toEqual(['Pessoal']);
    const archived = await loadArchivedFoldersWithBoards(repositories);
    expect(archived.map((item) => item.folder.title)).toEqual(['Trabalho']);
    expect(archived[0]?.boards.map((board) => board.title)).toEqual(['Sprint']);
    expect(await repositories.folders.countArchived()).toBe(1);
  });

  test('unpins the folder and frees its pinned slot', async () => {
    const [folder] = await createFolders(['Trabalho']);
    await repositories.folders.setPinnedAt(folder!.id, PINNED_AT);

    const place = await archiveFolder(folder!.id, repositories.folders);

    expect(place?.pinnedAt).toBe(PINNED_AT);
    expect((await repositories.folders.getById(folder!.id))?.pinnedAt).toBeNull();
    expect(await repositories.folders.countPinned()).toBe(0);
  });

  test('ignores a folder that is already archived or does not exist', async () => {
    const [folder] = await createFolders(['Trabalho']);
    await archiveFolder(folder!.id, repositories.folders);

    expect(await archiveFolder(folder!.id, repositories.folders)).toBeNull();
    expect(await archiveFolder('missing', repositories.folders)).toBeNull();
  });

  test('lists archived folders from the most recently archived', async () => {
    const [first, second] = await createFolders(['Antiga', 'Recente']);
    await repositories.folders.setPlacement(first!.id, {
      position: first!.position,
      pinnedAt: null,
      archivedAt: '2026-05-01T10:00:00.000Z',
    });
    await repositories.folders.setPlacement(second!.id, {
      position: second!.position,
      pinnedAt: null,
      archivedAt: '2026-05-02T10:00:00.000Z',
    });

    const titles = (await repositories.folders.listArchived()).map((folder) => folder.title);

    expect(titles).toEqual(['Recente', 'Antiga']);
  });
});

describe('unarchiveFolder', () => {
  test('brings the folder back at the end of the active list, unpinned', async () => {
    const [work] = await createFolders(['Trabalho', 'Pessoal', 'Estudos']);
    await repositories.folders.setPinnedAt(work!.id, PINNED_AT);
    await archiveFolder(work!.id, repositories.folders);

    await unarchiveFolder(work!.id, repositories.folders);

    expect(await activeTitles()).toEqual(['Pessoal', 'Estudos', 'Trabalho']);
    expect((await repositories.folders.getById(work!.id))?.pinnedAt).toBeNull();
    expect(await loadArchivedFoldersWithBoards(repositories)).toEqual([]);
  });

  test('ignores a folder that is not archived', async () => {
    const [folder] = await createFolders(['Trabalho']);

    expect(await unarchiveFolder(folder!.id, repositories.folders)).toBeNull();
  });
});

describe('restoreFolderPlace', () => {
  test('undoing an archive brings the folder back to its place and pin', async () => {
    const [work] = await createFolders(['Trabalho', 'Pessoal']);
    await repositories.folders.setPinnedAt(work!.id, PINNED_AT);
    const place = await archiveFolder(work!.id, repositories.folders);

    await restoreFolderPlace(place!, repositories.folders);

    const folder = await repositories.folders.getById(work!.id);
    expect(folder).toMatchObject({ archivedAt: null, pinnedAt: PINNED_AT });
    expect(await activeTitles()).toEqual(['Trabalho', 'Pessoal']);
  });

  test('comes back unpinned when the Home already has the maximum pinned folders', async () => {
    const [work] = await createFolders(['Trabalho']);
    await repositories.folders.setPinnedAt(work!.id, PINNED_AT);
    const place = await archiveFolder(work!.id, repositories.folders);
    await fillPinnedFolders();

    await restoreFolderPlace(place!, repositories.folders);

    expect((await repositories.folders.getById(work!.id))?.pinnedAt).toBeNull();
    expect(await repositories.folders.countPinned()).toBe(PINNED_FOLDERS_LIMIT);
  });

  test('undo and redo through the history switch the folder back and forth', async () => {
    const [work] = await createFolders(['Trabalho', 'Pessoal']);
    const place = await archiveFolder(work!.id, repositories.folders);

    const redo = await applyUndo({ kind: 'setFolderPlace', place: place! }, repositories);
    const afterUndo = await activeTitles();
    await applyUndo(redo!, repositories);

    expect(afterUndo).toEqual(['Trabalho', 'Pessoal']);
    const active = await loadFoldersWithBoards(repositories);
    expect(active.map((item) => item.folder.title)).toEqual(['Pessoal']);
  });

  test('returns null when the folder no longer exists', async () => {
    const [folder] = await createFolders(['Trabalho']);
    const place = await archiveFolder(folder!.id, repositories.folders);
    await repositories.folders.remove(folder!.id);

    expect(await restoreFolderPlace(place!, repositories.folders)).toBeNull();
  });
});
