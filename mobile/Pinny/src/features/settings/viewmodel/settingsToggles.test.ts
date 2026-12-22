import { act, renderHook, waitFor } from '@testing-library/react-native';

import { preferencesRepository } from '../model/preferencesRepository';
import { useNotificationsSettingsViewModel } from './useNotificationsSettingsViewModel';
import { useShakeToggle } from './useShakeToggle';

// O banco do app é um só por arquivo de teste: limpa as opções entre os testes.
beforeEach(async () => {
  await preferencesRepository.setFlag('shakeToUndoDisabled', false);
  await preferencesRepository.setFlag('remindersDisabled', false);
});

describe('useShakeToggle', () => {
  test('starts on for a new user', async () => {
    const { result } = await renderHook(() => useShakeToggle());

    await waitFor(() => expect(result.current.value).toBe(true));
  });

  test('turning off updates the value and saves the preference', async () => {
    const { result } = await renderHook(() => useShakeToggle());

    await act(async () => {
      await result.current.change(false);
    });

    expect(result.current.value).toBe(false);
    expect(await preferencesRepository.getFlag('shakeToUndoDisabled')).toBe(true);
  });

  test('a new render reads the saved value', async () => {
    await preferencesRepository.setFlag('shakeToUndoDisabled', true);

    const { result } = await renderHook(() => useShakeToggle());

    await waitFor(() => expect(result.current.value).toBe(false));
  });
});

describe('useNotificationsSettingsViewModel', () => {
  test('starts with reminders on for a new user', async () => {
    const { result } = await renderHook(() => useNotificationsSettingsViewModel());

    await waitFor(() => expect(result.current.remindersOn).toBe(true));
    expect(result.current.errorText).toBeNull();
  });

  test('turning reminders off updates the value and saves the preference', async () => {
    const { result } = await renderHook(() => useNotificationsSettingsViewModel());

    await act(async () => {
      await result.current.changeReminders(false);
    });

    expect(result.current.remindersOn).toBe(false);
    expect(await preferencesRepository.getFlag('remindersDisabled')).toBe(true);
  });

  test('a new render reads the saved value', async () => {
    await preferencesRepository.setFlag('remindersDisabled', true);

    const { result } = await renderHook(() => useNotificationsSettingsViewModel());

    await waitFor(() => expect(result.current.remindersOn).toBe(false));
  });
});
