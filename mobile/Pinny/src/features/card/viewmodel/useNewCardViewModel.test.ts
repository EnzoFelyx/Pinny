import { act, renderHook, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import * as Notifications from 'expo-notifications';

import { db } from '@/db/client';
import { cardCreatedSignal } from '@/features/board/viewmodel/cardCreatedSignal';
import { historyStore } from '@/features/history/model/historyStore';
import { openRoute } from '@/navigation/openRoute';
import { createTestRepositories, seedBoard } from '@/test/testRepositories';

import { useNewCardViewModel } from './useNewCardViewModel';

jest.mock('@/navigation/openRoute', () => ({ openRoute: jest.fn() }));

const repositories = createTestRepositories(db);

function mockNotificationAccess(status: 'granted' | 'denied' | 'undetermined') {
  jest
    .mocked(Notifications.getPermissionsAsync)
    .mockResolvedValue({ status, granted: status === 'granted' } as never);
}

async function renderNewCard() {
  const { todo } = await seedBoard(repositories);
  const hook = await renderHook(() => useNewCardViewModel(todo.id));
  // Espera a leitura da permissão de notificações.
  await waitFor(() => expect(Notifications.getPermissionsAsync).toHaveBeenCalled());
  return { ...hook, columnId: todo.id };
}

beforeEach(() => {
  jest.mocked(router.back).mockClear();
  jest.mocked(openRoute).mockClear();
  jest.mocked(Notifications.getPermissionsAsync).mockClear();
  mockNotificationAccess('undetermined');
});

describe('useNewCardViewModel', () => {
  test('cannot create without a title', async () => {
    const { result } = await renderNewCard();

    await act(() => result.current.changeTitle('   '));

    expect(result.current.canCreate).toBe(false);
  });

  test('creates the card at the end of the column, with undo, and tells the board', async () => {
    const { result, columnId } = await renderNewCard();
    const created = jest.fn();
    const unsubscribe = cardCreatedSignal.subscribe(created);
    await act(() => result.current.changeTitle('  Estudar  '));

    await act(() => result.current.create());
    unsubscribe();

    const [card] = await repositories.cards.listByColumn(columnId);
    expect(card).toMatchObject({ title: 'Estudar', dueAt: null, reminderMinutes: null });
    expect(created).toHaveBeenCalledWith(expect.objectContaining({ id: card?.id }));
    expect(historyStore.nextUndoName()).toBe('Criação');
    expect(router.back).toHaveBeenCalledTimes(1);
    expect(openRoute).not.toHaveBeenCalled();
  });

  test('the deadline starts tomorrow at 9h with the default reminder', async () => {
    const { result, columnId } = await renderNewCard();
    await act(() => result.current.changeTitle('Dentista'));

    await act(() => result.current.toggleDueDate(true));
    await act(() => result.current.create());

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(9, 0, 0, 0);
    const [card] = await repositories.cards.listByColumn(columnId);
    expect(card).toMatchObject({ dueAt: tomorrow.toISOString(), reminderMinutes: 15 });
  });

  test('a first reminder opens the notifications explanation after closing', async () => {
    const { result } = await renderNewCard();
    await act(() => result.current.changeTitle('Dentista'));
    await act(() => result.current.toggleDueDate(true));

    await act(() => result.current.create());

    expect(openRoute).toHaveBeenCalledWith('/permissions/notifications');
  });

  test('turning the deadline off creates the card without one', async () => {
    const { result, columnId } = await renderNewCard();
    await act(() => result.current.changeTitle('Dentista'));
    await act(() => result.current.toggleDueDate(true));

    await act(() => result.current.toggleDueDate(false));
    await act(() => result.current.create());

    const [card] = await repositories.cards.listByColumn(columnId);
    expect(card?.dueAt).toBeNull();
    expect(result.current.dueDate).toBeNull();
  });

  test('filled by the voice "Editar", keeps the description and priority said', async () => {
    const { todo } = await seedBoard(repositories);
    const dueAt = new Date(2030, 0, 10, 14).toISOString();
    const { result } = await renderHook(() =>
      useNewCardViewModel(todo.id, {
        title: 'Pagar o aluguel',
        description: 'Pelo app do banco',
        dueAt,
        priority: 'high',
      }),
    );

    await act(() => result.current.create());

    const [card] = await repositories.cards.listByColumn(todo.id);
    expect(result.current.hasDescription).toBe(true);
    expect(card).toMatchObject({
      title: 'Pagar o aluguel',
      description: 'Pelo app do banco',
      dueAt,
      priority: 'high',
      reminderMinutes: 15,
    });
  });

  test('the microphone closes the sheet and opens the voice screen', async () => {
    const { result, columnId } = await renderNewCard();

    await act(() => result.current.openVoice());

    expect(router.back).toHaveBeenCalledTimes(1);
    expect(openRoute).toHaveBeenCalledWith({ pathname: '/card/voice', params: { columnId } });
  });
});
