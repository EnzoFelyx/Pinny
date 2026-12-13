import { act, renderHook } from '@testing-library/react-native';
import { router } from 'expo-router';

import { speechService } from '../model/speechService';
import { microphonePermissionSignal } from './microphonePermissionSignal';
import { useMicrophonePermissionViewModel } from './useMicrophonePermissionViewModel';
import { toVoicePreview } from './voicePreview';
import {
  formatElapsed,
  microphoneState,
  voiceBlocked,
  voiceStatusHint,
  voiceStatusText,
} from './voiceStatus';

jest.mock('../model/speechService', () => ({
  speechService: { requestAccess: jest.fn() },
}));

describe('useMicrophonePermissionViewModel', () => {
  test('"Continuar" asks iOS, closes and tells the voice screen the answer', async () => {
    jest.mocked(speechService.requestAccess).mockResolvedValue(true);
    const answered = jest.fn();
    const unsubscribe = microphonePermissionSignal.subscribe(answered);
    const { result } = await renderHook(() => useMicrophonePermissionViewModel());

    await act(() => result.current.allow());
    unsubscribe();

    expect(router.back).toHaveBeenCalled();
    expect(answered).toHaveBeenCalledWith(true);
  });
});

describe('voice status', () => {
  test('says what the screen is doing', () => {
    expect(voiceStatusText('listening', null)).toBe('Ouvindo…');
    expect(voiceStatusText('preview', '0:08')).toBe('Tudo anotado · 0:08');
    expect(voiceStatusText('ready', null)).toBe('Toque no microfone e fale o seu cartão');
  });

  test('only a denied microphone offers the settings', () => {
    expect(voiceBlocked('denied')?.canOpenSettings).toBe(true);
    expect(voiceBlocked('unavailable')?.canOpenSettings).toBe(false);
    expect(voiceBlocked('ready')).toBeNull();
  });

  test('formats the length of the speech', () => {
    expect(formatElapsed(8_200)).toBe('0:08');
    expect(formatElapsed(75_000)).toBe('1:15');
  });
});

describe('after speaking', () => {
  test('the microphone stops looking on while the card is built and when it is ready', () => {
    expect(microphoneState('listening')).toBe('listening');
    expect(microphoneState('thinking')).toBe('thinking');
    expect(microphoneState('preview')).toBe('done');
    expect(microphoneState('ready')).toBe('idle');
  });

  test('a hint says the microphone is already off', () => {
    expect(voiceStatusHint('listening')).toBeNull();
    expect(voiceStatusHint('thinking')).toBe('Já ouvi você. O microfone está desligado.');
    expect(voiceStatusHint('preview')).toBe(
      'O microfone está desligado. Toque nele para falar de novo.',
    );
  });
});

describe('toVoicePreview', () => {
  const columns = [{ id: 'doing', title: 'Em andamento' }];

  test('shows the deadline, the column and the default reminder', () => {
    const now = new Date(2026, 4, 18, 8);
    const preview = toVoicePreview(
      {
        title: 'Enviar a proposta',
        description: '',
        dueAt: new Date(2026, 4, 18, 10).toISOString(),
        priority: 'high',
        columnId: 'doing',
      },
      columns,
      now,
    );

    expect(preview).toMatchObject({ title: 'Enviar a proposta', priority: 'high' });
    expect(preview.dueText).toBe('Hoje, 18 mai · 10:00');
    expect(preview.details).toBe('Em andamento · Lembrete às 09:45');
  });

  test('without a deadline, only the column', () => {
    const preview = toVoicePreview(
      { title: 'Ler', description: '', dueAt: null, priority: null, columnId: 'doing' },
      columns,
      new Date(),
    );

    expect(preview.dueText).toBeNull();
    expect(preview.details).toBe('Em andamento');
  });
});
