import { act, renderHook, waitFor } from '@testing-library/react-native';
import { NO_AUTOMATION } from '@/features/automations/model/columnAutomation';
import { router } from 'expo-router';

import { db } from '@/db/client';
import { openRoute } from '@/navigation/openRoute';
import { emitDataChange } from '@/test/dataChanges';
import { createTestRepositories } from '@/test/testRepositories';

import { useRenameTemplateViewModel } from './useRenameTemplateViewModel';
import { useTemplatePreviewViewModel } from './useTemplatePreviewViewModel';

jest.mock('@/navigation/openRoute', () => ({ openRoute: jest.fn() }));

const repositories = createTestRepositories(db);
const content = { columns: [{ title: 'A fazer', cards: [], ...NO_AUTOMATION }], labels: [] };

beforeEach(() => {
  jest.mocked(router.back).mockClear();
});

describe('useTemplatePreviewViewModel', () => {
  test('shows a ready template with its columns and sample cards', async () => {
    const { result } = await renderHook(() => useTemplatePreviewViewModel('viagem'));

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.preview?.title).toBe('Viagem');
    expect(result.current.preview?.columns[0]).toMatchObject({
      title: 'Antes',
      cards: [
        { key: '0', title: 'Reservar hotel' },
        { key: '1', title: 'Fazer as malas' },
      ],
      moreText: null,
    });
  });

  test('a saved template shows up to 4 cards per column and "+N cartões"', async () => {
    const cards = ['A', 'B', 'C', 'D', 'E', 'F'].map((title) => ({
      title,
      description: '',
      priority: null,
      labels: [],
      checklist: [],
    }));
    const saved = await repositories.templates.create('Muitos', {
      columns: [{ title: 'Fila', cards, ...NO_AUTOMATION }],
      labels: [],
    });

    const { result } = await renderHook(() => useTemplatePreviewViewModel(saved.id));

    await waitFor(() => expect(result.current.preview?.title).toBe('Muitos'));
    expect(result.current.preview?.details).toBe('1 coluna · 6 cartões');
    expect(result.current.preview?.columns[0]?.cards).toHaveLength(4);
    expect(result.current.preview?.columns[0]?.moreText).toBe('+2 cartões');
  });

  test('"Usar este modelo" opens the new board sheet', async () => {
    const { result } = await renderHook(() => useTemplatePreviewViewModel('estudos'));
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => result.current.useTemplate());

    expect(openRoute).toHaveBeenCalledWith({
      pathname: '/templates/[templateId]/new-board',
      params: { templateId: 'estudos' },
    });
  });

  test('goes back when the saved template is deleted', async () => {
    const saved = await repositories.templates.create('Passageiro', content);
    const { result } = await renderHook(() => useTemplatePreviewViewModel(saved.id));
    await waitFor(() => expect(result.current.preview?.title).toBe('Passageiro'));

    await repositories.templates.remove(saved.id);
    await act(async () => emitDataChange());

    await waitFor(() => expect(router.back).toHaveBeenCalled());
  });
});

describe('useRenameTemplateViewModel', () => {
  test('opens with the current name and renames the template', async () => {
    const saved = await repositories.templates.create('Rascunho de semana', content);
    const { result } = await renderHook(() => useRenameTemplateViewModel(saved.id));
    await waitFor(() => expect(result.current.name).toBe('Rascunho de semana'));
    expect(result.current.canSave).toBe(true);

    await act(async () => result.current.changeName('Semana final'));
    await act(() => result.current.save());

    expect((await repositories.templates.getById(saved.id))?.title).toBe('Semana final');
    expect(router.back).toHaveBeenCalledTimes(1);
  });

  test('does not take the name of a ready template', async () => {
    const saved = await repositories.templates.create('Outro nome', content);
    const { result } = await renderHook(() => useRenameTemplateViewModel(saved.id));
    await waitFor(() => expect(result.current.name).toBe('Outro nome'));

    await act(async () => result.current.changeName('Estudos'));

    await waitFor(() => expect(result.current.canSave).toBe(false));
    expect(result.current.errorText).toBe('Já existe um modelo com esse nome. Que tal outro?');
  });
});
