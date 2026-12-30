import { act, renderHook, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';

import { db } from '@/db/client';
import { snackbarStore } from '@/features/feedback/model/snackbarStore';
import { openRoute } from '@/navigation/openRoute';
import { makeCard } from '@/test/factories';
import { createTestRepositories, seedBoard, seedCards, titlesIn } from '@/test/testRepositories';

import { cardCreatedSignal } from './cardCreatedSignal';
import { useBoardViewModel } from './useBoardViewModel';

jest.mock('@/navigation/openRoute', () => ({ openRoute: jest.fn() }));

const repositories = createTestRepositories(db);

// Quadro "Semana" (pasta "Pessoal") com "Mercado" e "Academia" em "Pendentes" e "Concluídas" vazia.
async function seedWeek() {
  const { board, todo, done } = await seedBoard(repositories);
  const [groceries, gym] = await seedCards(repositories, todo.id, ['Mercado', 'Academia']);
  return { boardId: board.id, todo, done, groceriesId: groceries ?? '', gymId: gym ?? '' };
}

async function renderBoard(boardId: string) {
  const hook = await renderHook(() => useBoardViewModel(boardId));
  await waitFor(() => expect(hook.result.current.isLoading).toBe(false));
  return hook;
}

beforeEach(() => {
  jest.mocked(openRoute).mockClear();
  jest.mocked(router.back).mockClear();
});

describe('useBoardViewModel', () => {
  test('starts loading and then shows the board title, subtitle and columns in order', async () => {
    const { boardId } = await seedWeek();
    const loadingStates: boolean[] = [];

    const { result } = await renderHook(() => {
      const viewModel = useBoardViewModel(boardId);
      loadingStates.push(viewModel.isLoading);
      return viewModel;
    });

    expect(loadingStates[0]).toBe(true);
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.title).toBe('Semana');
    expect(result.current.subtitle).toBe('Pessoal / 2 cartões');
    expect(result.current.errorText).toBeNull();
    expect(result.current.columns.map((column) => column.title)).toEqual([
      'Pendentes',
      'Concluídas',
    ]);
    expect(result.current.columns[0]?.cards.map((card) => card.title)).toEqual([
      'Mercado',
      'Academia',
    ]);
  });

  test('shows a new board with no cards as empty columns', async () => {
    const { board } = await seedBoard(repositories);

    const { result } = await renderBoard(board.id);

    expect(result.current.subtitle).toBe('Pessoal / 0 cartões');
    expect(result.current.columns.map((column) => column.cards.length)).toEqual([0, 0]);
    expect(result.current.searchResultText).toBeNull();
  });

  test('goes back and keeps loading when the board does not exist', async () => {
    const { result } = await renderHook(() => useBoardViewModel('missing-board'));

    await waitFor(() => expect(router.back).toHaveBeenCalled());
    expect(result.current.isLoading).toBe(true);
    expect(result.current.errorText).toBeNull();
    expect(result.current.title).toBe('');
  });

  test('pressing a card opens its detail route outside selection mode', async () => {
    const { boardId, groceriesId } = await seedWeek();
    const { result } = await renderBoard(boardId);

    await act(async () => result.current.pressCard(groceriesId));

    expect(openRoute).toHaveBeenCalledWith({
      pathname: '/card/[cardId]',
      params: { cardId: groceriesId },
    });
  });

  test('pressing a card in selection mode toggles its mark instead of opening it', async () => {
    const { boardId, groceriesId } = await seedWeek();
    const { result } = await renderBoard(boardId);

    await act(async () => result.current.selection.start());
    await act(async () => result.current.pressCard(groceriesId));

    expect(openRoute).not.toHaveBeenCalled();
    expect(result.current.selection.selectedIds?.has(groceriesId)).toBe(true);
    expect(result.current.selectedInOrder).toEqual([groceriesId]);

    await act(async () => result.current.pressCard(groceriesId));

    expect(result.current.selection.selectedIds?.has(groceriesId)).toBe(false);
  });

  test('openArchived opens the archived cards route of the board', async () => {
    const { boardId } = await seedWeek();
    const { result } = await renderBoard(boardId);

    await act(async () => result.current.openArchived());

    expect(openRoute).toHaveBeenCalledWith({
      pathname: '/board/[boardId]/archived',
      params: { boardId },
    });
  });

  test('addCard opens the new card sheet for the column', async () => {
    const { boardId, todo } = await seedWeek();
    const { result } = await renderBoard(boardId);

    await act(async () => result.current.addCard(todo.id));

    expect(openRoute).toHaveBeenCalledWith({
      pathname: '/card/new',
      params: { columnId: todo.id },
    });
  });

  test('searching keeps only the matching cards and reports the count', async () => {
    const { boardId } = await seedWeek();
    const { result } = await renderBoard(boardId);

    await act(async () => result.current.search.start());
    await act(async () => result.current.search.setQuery('merc'));

    await waitFor(() =>
      expect(result.current.columns[0]?.visibleCards.map((card) => card.title)).toEqual([
        'Mercado',
      ]),
    );
    expect(result.current.searchResultText).toBe('1 cartão encontrado');
    expect(result.current.searchMatch?.columnId).toBe(result.current.columns[0]?.id);
  });

  test('warns that the search hides a new card, without blaming the filters', async () => {
    const { boardId, todo } = await seedWeek();
    const { result } = await renderBoard(boardId);
    await act(async () => result.current.search.start());
    await act(async () => result.current.search.setQuery('merc'));
    await waitFor(() => expect(result.current.searchResultText).toBe('1 cartão encontrado'));

    await act(async () =>
      cardCreatedSignal.emit(makeCard({ columnId: todo.id, title: 'Mercearia' })),
    );
    expect(snackbarStore.getSnapshot()).toBeNull();

    await act(async () =>
      cardCreatedSignal.emit(makeCard({ columnId: todo.id, title: 'Dentista' })),
    );
    expect(snackbarStore.getSnapshot()?.message).toBe('Cartão criado, mas escondido pela busca');
  });

  test('searching for something absent reports no cards found', async () => {
    const { boardId } = await seedWeek();
    const { result } = await renderBoard(boardId);

    await act(async () => result.current.search.start());
    await act(async () => result.current.search.setQuery('zzz'));

    await waitFor(() => expect(result.current.searchResultText).toBe('Nenhum cartão encontrado'));
    expect(result.current.columns.every((column) => column.visibleCards.length === 0)).toBe(true);
    expect(result.current.searchMatch).toBeNull();
  });

  test('closing the search shows every card again and clears the result text', async () => {
    const { boardId } = await seedWeek();
    const { result } = await renderBoard(boardId);
    await act(async () => result.current.search.start());
    await act(async () => result.current.search.setQuery('merc'));
    await waitFor(() => expect(result.current.searchResultText).not.toBeNull());

    await act(async () => result.current.search.cancel());

    await waitFor(() => expect(result.current.searchResultText).toBeNull());
    expect(result.current.columns[0]?.visibleCards.map((card) => card.title)).toEqual([
      'Mercado',
      'Academia',
    ]);
  });

  test('moving a card to another column persists and updates the board', async () => {
    const { boardId, todo, done, groceriesId } = await seedWeek();
    const { result } = await renderBoard(boardId);

    await act(async () => result.current.moveCard(groceriesId, done.id, 0));

    await waitFor(() =>
      expect(result.current.columns[1]?.cards.map((card) => card.title)).toEqual(['Mercado']),
    );
    expect(result.current.columns[0]?.cards.map((card) => card.title)).toEqual(['Academia']);
    expect(await titlesIn(repositories, todo.id)).toEqual(['Academia']);
    expect(await titlesIn(repositories, done.id)).toEqual(['Mercado']);
  });

  test('reordering a card inside its column persists the new order', async () => {
    const { boardId, todo, gymId } = await seedWeek();
    const { result } = await renderBoard(boardId);

    await act(async () => result.current.moveCard(gymId, todo.id, 0));

    expect(await titlesIn(repositories, todo.id)).toEqual(['Academia', 'Mercado']);
    await waitFor(() =>
      expect(result.current.columns[0]?.cards.map((card) => card.title)).toEqual([
        'Academia',
        'Mercado',
      ]),
    );
  });

  test('moveCardToAdjacentColumn moves to the next column and returns null at the edge', async () => {
    const { boardId, done, groceriesId } = await seedWeek();
    const { result } = await renderBoard(boardId);

    let announcement: string | null = null;
    await act(async () => {
      announcement = result.current.moveCardToAdjacentColumn(groceriesId, 1);
    });

    expect(announcement).not.toBeNull();
    await waitFor(async () => expect(await titlesIn(repositories, done.id)).toEqual(['Mercado']));
    await waitFor(() => expect(result.current.columns[1]?.cards.length).toBe(1));
    expect(result.current.moveCardToAdjacentColumn(groceriesId, 1)).toBeNull();
  });

  test('goBack calls router.back', async () => {
    const { boardId } = await seedWeek();
    const { result } = await renderBoard(boardId);

    result.current.goBack();

    expect(router.back).toHaveBeenCalledTimes(1);
  });
});
