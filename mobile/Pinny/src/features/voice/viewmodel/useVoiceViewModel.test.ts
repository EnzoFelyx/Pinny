import { act, renderHook, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';

import { db } from '@/db/client';
import { historyStore } from '@/features/history/model/historyStore';
import { openRoute } from '@/navigation/openRoute';
import { createTestRepositories, seedBoard } from '@/test/testRepositories';

import { type SpeechListeners, speechService } from '../model/speechService';
import { microphonePermissionSignal } from './microphonePermissionSignal';
import { useVoiceViewModel } from './useVoiceViewModel';

jest.mock('@/navigation/openRoute', () => ({ openRoute: jest.fn() }));
jest.mock('../model/speechService', () => ({
  speechService: {
    isAvailable: jest.fn(),
    getAccess: jest.fn(),
    requestAccess: jest.fn(),
    listen: jest.fn(),
    start: jest.fn(),
    stop: jest.fn(),
    abort: jest.fn(),
    openSettings: jest.fn(() => Promise.resolve()),
  },
}));

const repositories = createTestRepositories(db);
const speech = jest.mocked(speechService);
let listeners: SpeechListeners;

async function renderVoice() {
  const { todo } = await seedBoard(repositories);
  const hook = await renderHook(() => useVoiceViewModel(todo.id));
  await waitFor(() => expect(hook.result.current.phase).not.toBe('checking'));
  return { ...hook, columnId: todo.id };
}

// O iPhone ouviu a frase e terminou.
async function say(spoken: string) {
  await act(() => {
    listeners.onStart();
    listeners.onResult(spoken, true);
    listeners.onEnd();
  });
}

beforeEach(() => {
  jest.clearAllMocks();
  speech.isAvailable.mockResolvedValue(true);
  speech.getAccess.mockResolvedValue('granted');
  speech.listen.mockImplementation((next) => {
    listeners = next;
    return jest.fn();
  });
});

describe('useVoiceViewModel', () => {
  test('with the microphone allowed, starts listening right away', async () => {
    const { result } = await renderVoice();

    await waitFor(() => expect(result.current.phase).toBe('listening'));
    expect(speech.start).toHaveBeenCalledTimes(1);
  });

  test('the spoken phrase becomes a preview, and nothing is saved before confirming', async () => {
    const { result, columnId } = await renderVoice();

    await say('Me lembra de estudar amanhã às 14h');

    await waitFor(() => expect(result.current.phase).toBe('preview'));
    expect(result.current.transcript).toBe('Me lembra de estudar amanhã às 14h');
    expect(result.current.preview).toMatchObject({ title: 'Estudar', priority: null });
    expect(result.current.preview?.dueText).toMatch(/14:00/);
    expect(await repositories.cards.listByColumn(columnId)).toEqual([]);
  });

  test('confirming creates the card with undo and closes', async () => {
    const { result, columnId } = await renderVoice();
    await say('Comprar pão');
    await waitFor(() => expect(result.current.phase).toBe('preview'));

    await act(() => result.current.confirm());

    const [card] = await repositories.cards.listByColumn(columnId);
    expect(card?.title).toBe('Comprar pão');
    expect(historyStore.nextUndoName()).toBe('Criação');
    expect(router.back).toHaveBeenCalled();
  });

  test('"Editar" opens the new card sheet filled with what was said', async () => {
    const { result, columnId } = await renderVoice();
    await say('Pagar o aluguel amanhã, prioridade alta');
    await waitFor(() => expect(result.current.phase).toBe('preview'));

    await act(() => result.current.edit());

    expect(router.back).toHaveBeenCalled();
    expect(openRoute).toHaveBeenCalledWith({
      pathname: '/card/new',
      params: expect.objectContaining({
        columnId,
        title: 'Pagar o aluguel',
        priority: 'high',
        dueAt: expect.any(String),
      }),
    });
  });

  test('silence goes back to waiting with a hint', async () => {
    const { result } = await renderVoice();

    await act(() => {
      listeners.onError('no-speech');
      listeners.onEnd();
    });

    expect(result.current.phase).toBe('ready');
    expect(result.current.notice).toBe('Não ouvi nada. Toque no microfone para tentar de novo.');
  });

  test('when the iPhone cannot recognize speech on the device, explains how to turn it on', async () => {
    const { result } = await renderVoice();

    await act(() => {
      listeners.onError('unavailable');
      listeners.onEnd();
    });

    expect(result.current.phase).toBe('unavailable');
    expect(result.current.notice).toBeNull();
  });

  test('the first time, explains the microphone before asking and listens once allowed', async () => {
    speech.getAccess.mockResolvedValue('undetermined');
    const { result } = await renderVoice();
    await waitFor(() => expect(openRoute).toHaveBeenCalledWith('/permissions/microphone'));
    expect(speech.start).not.toHaveBeenCalled();

    await act(() => microphonePermissionSignal.emit(true));

    expect(result.current.phase).toBe('listening');
    expect(speech.start).toHaveBeenCalledTimes(1);
  });

  test('a denied microphone offers the settings and writing instead', async () => {
    speech.getAccess.mockResolvedValue('denied');
    const { result, columnId } = await renderVoice();
    await waitFor(() => expect(result.current.phase).toBe('denied'));

    await act(() => result.current.writeInstead());

    expect(result.current.blocked?.canOpenSettings).toBe(true);
    expect(openRoute).toHaveBeenCalledWith({ pathname: '/card/new', params: { columnId } });
  });

  test('without Portuguese on the device, explains and does not listen', async () => {
    speech.isAvailable.mockResolvedValue(false);

    const { result } = await renderVoice();

    expect(result.current.phase).toBe('unavailable');
    expect(result.current.blocked?.canOpenSettings).toBe(false);
    expect(speech.start).not.toHaveBeenCalled();
  });

  test('leaving the screen cancels the listening', async () => {
    const { unmount } = await renderVoice();

    await act(() => unmount());

    expect(speech.abort).toHaveBeenCalled();
  });
});
