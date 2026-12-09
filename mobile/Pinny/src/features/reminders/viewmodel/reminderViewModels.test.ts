import { act, renderHook, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';

import { openRoute } from '@/navigation/openRoute';
import { emitDataChange } from '@/test/dataChanges';

import { notificationService } from '../model/notificationService';
import { useNotificationPermissionViewModel } from './useNotificationPermissionViewModel';
import { useReminderSync } from './useReminderSync';

jest.mock('@/navigation/openRoute', () => ({ openRoute: jest.fn() }));
jest.mock('../model/notificationService', () => ({
  notificationService: {
    getAccess: jest.fn(() => Promise.resolve('granted')),
    requestAccess: jest.fn(() => Promise.resolve(true)),
    listScheduled: jest.fn(() => Promise.resolve([])),
    schedule: jest.fn(() => Promise.resolve()),
    cancel: jest.fn(() => Promise.resolve()),
    showWhileOpen: jest.fn(),
    onReminderTapped: jest.fn(() => () => undefined),
    openSettings: jest.fn(() => Promise.resolve()),
  },
}));

const service = jest.mocked(notificationService);

beforeEach(() => {
  jest.clearAllMocks();
});

describe('useReminderSync', () => {
  test('syncs on open and again after the database changes', async () => {
    await renderHook(() => useReminderSync());
    await waitFor(() => expect(service.listScheduled).toHaveBeenCalledTimes(1));

    await act(async () => emitDataChange());

    await waitFor(() => expect(service.listScheduled).toHaveBeenCalledTimes(2));
  });

  test('shows reminders as banners and opens the card of a tapped reminder', async () => {
    await renderHook(() => useReminderSync());

    expect(service.showWhileOpen).toHaveBeenCalled();
    const [listener] = service.onReminderTapped.mock.calls[0]!;
    await act(async () => listener('card-9'));

    expect(openRoute).toHaveBeenCalledWith({
      pathname: '/card/[cardId]',
      params: { cardId: 'card-9' },
    });
  });
});

describe('useNotificationPermissionViewModel', () => {
  test('"Continuar" shows the system prompt and closes the sheet', async () => {
    const { result } = await renderHook(() => useNotificationPermissionViewModel());

    await act(() => result.current.allow());

    expect(service.requestAccess).toHaveBeenCalled();
    expect(router.back).toHaveBeenCalled();
  });
});
