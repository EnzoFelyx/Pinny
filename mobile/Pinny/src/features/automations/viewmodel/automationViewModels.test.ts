import { act, renderHook, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';

import { db } from '@/db/client';
import { openRoute } from '@/navigation/openRoute';
import { createTestRepositories, seedBoard } from '@/test/testRepositories';

import { useArchiveDaysViewModel } from './useArchiveDaysViewModel';
import { useAutomationsViewModel } from './useAutomationsViewModel';

jest.mock('@/navigation/openRoute', () => ({ openRoute: jest.fn() }));

const repositories = createTestRepositories(db);

beforeEach(() => {
  jest.mocked(router.back).mockClear();
  jest.mocked(openRoute).mockClear();
});

async function renderAutomations() {
  const { done } = await seedBoard(repositories);
  const hook = await renderHook(() => useAutomationsViewModel(done.id));
  await waitFor(() => expect(hook.result.current.automation).not.toBeNull());
  return { ...hook, columnId: done.id };
}

describe('useAutomationsViewModel', () => {
  test('shows the board and the column in the subtitle', async () => {
    const { result } = await renderAutomations();

    expect(result.current.subtitle).toBe('Semana · Concluídas');
    expect(result.current.checklistHint).toBe('Ao mover um cartão para Concluídas.');
  });

  test('each switch saves right away', async () => {
    const { result, columnId } = await renderAutomations();

    await act(() => result.current.setDone(true));
    await act(() => result.current.setAutoCheckChecklist(true));

    await waitFor(async () =>
      expect(await repositories.columns.getById(columnId)).toMatchObject({
        isDone: true,
        autoCheckChecklist: true,
      }),
    );
    expect(result.current.automation).toMatchObject({ isDone: true, autoCheckChecklist: true });
  });

  test('turning the archive rule on starts at 7 days', async () => {
    const { result, columnId } = await renderAutomations();

    await act(() => result.current.setArchiveEnabled(true));

    expect(result.current.archiveHint).toBe('Após 7 dias');
    await waitFor(async () =>
      expect((await repositories.columns.getById(columnId))?.archiveAfterDays).toBe(7),
    );
  });

  test('tapping the archive rule opens the days sheet', async () => {
    const { result, columnId } = await renderAutomations();

    await act(() => result.current.openArchiveDays());

    expect(openRoute).toHaveBeenCalledWith({
      pathname: '/column/[columnId]/archive-days',
      params: { columnId },
    });
  });
});

describe('useArchiveDaysViewModel', () => {
  test('starts at 7 days, saves the chosen days and closes the sheet', async () => {
    const { done } = await seedBoard(repositories);
    const { result } = await renderHook(() => useArchiveDaysViewModel(done.id));
    await waitFor(() => expect(result.current.days).toBe(7));

    await act(() => result.current.changeDays(12));
    await act(() => result.current.save());

    await waitFor(() => expect(router.back).toHaveBeenCalled());
    expect((await repositories.columns.getById(done.id))?.archiveAfterDays).toBe(12);
    expect(result.current.options).toHaveLength(30);
  });
});
