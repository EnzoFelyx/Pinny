import { act, renderHook, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';

import { db } from '@/db/client';
import { createTestRepositories } from '@/test/testRepositories';

import { useNewFolderViewModel } from './useNewFolderViewModel';
import { useRenameFolderViewModel } from './useRenameFolderViewModel';

const repositories = createTestRepositories(db);

beforeEach(() => {
  jest.mocked(router.back).mockClear();
});

describe('useNewFolderViewModel', () => {
  test('starts with the default look and creates the folder with the chosen icon and color', async () => {
    const { result } = await renderHook(() => useNewFolderViewModel());
    expect(result.current.appearance).toMatchObject({ icon: 'folder', color: 'lavender' });

    await act(async () => {
      result.current.changeName('Viagens');
      result.current.appearance.chooseIcon('plane');
      result.current.appearance.chooseColor('babyBlue');
    });
    await act(() => result.current.create());

    const folder = (await repositories.folders.list()).find((item) => item.title === 'Viagens');
    expect(folder).toMatchObject({ icon: 'plane', color: 'babyBlue' });
    expect(router.back).toHaveBeenCalledTimes(1);
  });
});

describe('useRenameFolderViewModel', () => {
  test('opens with the folder look and saves the name, icon and color together', async () => {
    const folder = await repositories.folders.create({
      title: 'Estudos',
      icon: 'book',
      color: 'mint',
    });
    const { result } = await renderHook(() => useRenameFolderViewModel(folder.id));
    await waitFor(() => expect(result.current.name).toBe('Estudos'));
    expect(result.current.appearance).toMatchObject({ icon: 'book', color: 'mint' });

    await act(async () => {
      result.current.changeName('Faculdade');
      result.current.appearance.chooseColor('peach');
    });
    await act(() => result.current.save());

    expect(await repositories.folders.getById(folder.id)).toMatchObject({
      title: 'Faculdade',
      icon: 'book',
      color: 'peach',
    });
  });
});
