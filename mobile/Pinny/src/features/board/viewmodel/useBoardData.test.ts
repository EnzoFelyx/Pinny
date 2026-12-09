import { renderHook, waitFor } from '@testing-library/react-native';

import { db } from '@/db/client';
import { createTestRepositories, seedBoard } from '@/test/testRepositories';

import { useBoardData } from './useBoardData';

const repositories = createTestRepositories(db);
const LONG_AGO = '2026-01-01T00:00:00.000Z';

describe('useBoardData', () => {
  test('leaving a board marks its folder as just used (it goes to the top of Home)', async () => {
    const { board, folder } = await seedBoard(repositories);
    await repositories.folders.setActivityAt(folder.id, LONG_AGO);
    const { result, unmount } = await renderHook(() => useBoardData(board.id));
    await waitFor(() => expect(result.current.data?.board.id).toBe(board.id));
    expect((await repositories.folders.getById(folder.id))?.activityAt).toBe(LONG_AGO);

    await unmount();

    await waitFor(async () =>
      expect((await repositories.folders.getById(folder.id))?.activityAt).not.toBe(LONG_AGO),
    );
  });
});
