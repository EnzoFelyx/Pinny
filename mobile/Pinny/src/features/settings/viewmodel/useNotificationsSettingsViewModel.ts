import { useCallback, useEffect, useState } from 'react';

import { notificationService } from '@/features/reminders/model/notificationService';
import { useGoBack } from '@/hooks/useGoBack';
import { ptBR } from '@/i18n/pt-BR';

import { preferencesRepository } from '../model/preferencesRepository';
import { areRemindersEnabled, setRemindersEnabled } from '../model/settingsPreferences';

const text = ptBR.settings.notifications;

// Ajustes > Notificações: liga e desliga os lembretes dos cartões (a conciliação de
// useReminderSync cancela ou agenda os avisos logo depois da mudança) e leva aos Ajustes do iPhone.
export function useNotificationsSettingsViewModel() {
  const [isOn, setIsOn] = useState(true);
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;
    areRemindersEnabled(preferencesRepository)
      .then((enabled) => {
        if (isActive) setIsOn(enabled);
      })
      .catch((error: unknown) => {
        console.warn('Falha ao ler a opção de lembretes.', error);
      });
    return () => {
      isActive = false;
    };
  }, []);

  const changeReminders = useCallback(async (value: boolean) => {
    setErrorText(null);
    setIsOn(value);
    try {
      await setRemindersEnabled(preferencesRepository, value);
    } catch (error: unknown) {
      console.warn('Falha ao salvar a opção de lembretes.', error);
      setIsOn(!value);
      setErrorText(text.errorText);
    }
  }, []);

  const openSystemSettings = useCallback(() => {
    notificationService.openSettings().catch((error: unknown) => {
      console.warn('Falha ao abrir os Ajustes.', error);
    });
  }, []);

  return {
    title: text.title,
    subtitle: text.subtitle,
    remindersLabel: text.reminders,
    remindersHint: text.remindersHint,
    remindersOn: isOn,
    errorText,
    helpTitle: text.helpTitle,
    helpMessage: text.helpMessage,
    openSettingsLabel: text.openSettings,
    changeReminders,
    openSystemSettings,
    goBack: useGoBack(),
  };
}
