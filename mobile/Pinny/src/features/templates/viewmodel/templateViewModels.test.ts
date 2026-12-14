import { act, renderHook, waitFor } from '@testing-library/react-native';
import { NO_AUTOMATION } from '@/features/automations/model/columnAutomation';
import { router } from 'expo-router';

import { db } from '@/db/client';
import { snackbarStore } from '@/features/feedback/model/snackbarStore';
import { historyStore } from '@/features/history/model/historyStore';
import { openRoute } from '@/navigation/openRoute';
import { emitDataChange } from '@/test/dataChanges';
import { createTestRepositories, seedBoard } from '@/test/testRepositories';

import { useNewBoardFromTemplateViewModel } from './useNewBoardFromTemplateViewModel';
import { useSaveTemplateViewModel } from './useSaveTemplateViewModel';
import { useTemplatesViewModel } from './useTemplatesViewModel';

jest.mock('@/navigation/openRoute', () => ({ openRoute: jest.fn() }));

// O banco do app é o mesmo em todos os testes do arquivo: cada teste confere só o que criou.
const repositories = createTestRepositories(db);
const content = { columns: [{ title: 'A fazer', cards: [], ...NO_AUTOMATION }], labels: [] };

beforeEach(() => {
  jest.mocked(router.back).mockClear();
  jest.mocked(openRoute).mockClear();
});

describe('useTemplatesViewModel', () => {
  test('shows the ready templates and the empty state of saved ones', async () => {
    const { result } = await renderHook(() => useTemplatesViewModel());

    await waitFor(() => expect(result.current.isSavedEmpty).toBe(true));
    expect(result.current.readyItems.map((item) => item.title)).toEqual([
      'Estudos',
      'Tarefas da semana',
      'Projeto pessoal',
      'Viagem',
    ]);
  });

  test('lists a saved template with its summary', async () => {
    const template = await repositories.templates.create('Sprint', {
      columns: [
        { title: 'A fazer', cards: [], ...NO_AUTOMATION },
        { title: 'Feito', cards: [], ...NO_AUTOMATION },
      ],
      labels: [{ name: 'Design', color: 'mint' }],
    });

    const { result } = await renderHook(() => useTemplatesViewModel());

    await waitFor(() =>
      expect(result.current.savedItems.find((item) => item.id === template.id)?.description).toBe(
        '2 colunas · 1 etiqueta',
      ),
    );
  });

  test('deletes a saved template after confirming and offers undo', async () => {
    const template = await repositories.templates.create('Rascunho', content);
    const { result } = await renderHook(() => useTemplatesViewModel());

    await act(async () => result.current.savedActions.delete(template.id));
    await waitFor(() =>
      expect(result.current.deleteRequest?.title).toBe('Apagar o modelo "Rascunho"?'),
    );
    await act(() => result.current.confirmDelete());

    expect(await repositories.templates.getById(template.id)).toBeNull();
    expect(historyStore.nextUndoName()).not.toBeNull();
    expect(snackbarStore.getSnapshot()?.message).toBe('Modelo apagado');
  });

  test('opens the preview of a template', async () => {
    const { result } = await renderHook(() => useTemplatesViewModel());

    await act(async () => result.current.openTemplate('viagem'));

    expect(openRoute).toHaveBeenCalledWith({
      pathname: '/templates/[templateId]',
      params: { templateId: 'viagem' },
    });
  });
});

describe('useNewBoardFromTemplateViewModel', () => {
  test('starts with the template name and the first folder, then creates and opens the board', async () => {
    const folder = await repositories.folders.create({ title: 'Viagens' });
    await repositories.folders.setPinnedAt(folder.id, new Date().toISOString());
    const { result } = await renderHook(() => useNewBoardFromTemplateViewModel('viagem'));
    await waitFor(() => expect(result.current.folderId).toBe(folder.id));

    expect(result.current.title).toBe('Novo quadro a partir de Viagem');
    expect(result.current.name).toBe('Viagem');
    await act(() => result.current.create());

    const [board] = await repositories.boards.listByFolder(folder.id);
    expect(board?.title).toBe('Viagem');
    expect(router.back).toHaveBeenCalledTimes(1);
    expect(openRoute).toHaveBeenCalledWith({
      pathname: '/board/[boardId]',
      params: { boardId: board?.id },
    });
  });

  test('goes back when the saved template no longer exists', async () => {
    await renderHook(() =>
      useNewBoardFromTemplateViewModel('6f1c2d3e-4b5a-4c6d-8e7f-9a0b1c2d3e4f'),
    );

    await waitFor(() => expect(router.back).toHaveBeenCalled());
  });
});

describe('useSaveTemplateViewModel', () => {
  test('starts with the board name and saves its structure as a template', async () => {
    const { board } = await seedBoard(repositories);
    const { result } = await renderHook(() => useSaveTemplateViewModel(board.id));
    await waitFor(() => expect(result.current.name).toBe('Semana'));

    await act(async () => result.current.changeName('Semana padrão'));
    await act(() => result.current.save());
    await act(async () => emitDataChange());

    const saved = (await repositories.templates.list()).find(
      (template) => template.title === 'Semana padrão',
    );
    expect(saved?.content.columns.map((column) => column.title)).toEqual([
      'Pendentes',
      'Concluídas',
    ]);
    expect(router.back).toHaveBeenCalledTimes(1);
    expect(snackbarStore.getSnapshot()?.message).toBe('Modelo salvo em Meus modelos');
  });

  test('includes the cards by default and leaves them out when switched off', async () => {
    const { board, todo } = await seedBoard(repositories);
    await repositories.cards.create({ columnId: todo.id, title: 'Mercado' });
    const { result } = await renderHook(() => useSaveTemplateViewModel(board.id));
    await waitFor(() =>
      expect(result.current.includeCards?.hint).toBe('1 cartão, sem prazos nem fotos'),
    );
    expect(result.current.includeCards?.value).toBe(true);

    await act(async () => result.current.includeCards?.change(false));
    await act(async () => result.current.changeName('Só a estrutura'));
    await act(() => result.current.save());

    const saved = (await repositories.templates.list()).find(
      (template) => template.title === 'Só a estrutura',
    );
    expect(saved?.content.columns.flatMap((column) => column.cards)).toEqual([]);
  });

  test('does not save a template with a name that already exists', async () => {
    const { board } = await seedBoard(repositories);
    await repositories.templates.create('Semana repetida', content);
    const { result } = await renderHook(() => useSaveTemplateViewModel(board.id));
    await waitFor(() => expect(result.current.name).toBe('Semana'));

    await act(async () => result.current.changeName('semana REPETIDA'));
    await waitFor(() => expect(result.current.canSave).toBe(false));
    expect(result.current.errorText).toBe('Já existe um modelo com esse nome. Que tal outro?');
    await act(() => result.current.save());

    const repeated = (await repositories.templates.list()).filter(
      (template) => template.title.toLowerCase() === 'semana repetida',
    );
    expect(repeated).toHaveLength(1);
    expect(router.back).not.toHaveBeenCalled();
  });

  test('a board without cards does not show the switch', async () => {
    const { board } = await seedBoard(repositories);
    const { result } = await renderHook(() => useSaveTemplateViewModel(board.id));

    await waitFor(() => expect(result.current.name).toBe('Semana'));
    expect(result.current.includeCards).toBeNull();
  });
});
