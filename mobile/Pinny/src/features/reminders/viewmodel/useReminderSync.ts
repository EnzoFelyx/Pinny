import { useEffect } from 'react';

import { useDataSync } from '@/hooks/useDataSync';
import { areRemindersEnabled } from '@/features/settings/model/settingsPreferences';
import { preferencesRepository } from '@/features/settings/model/preferencesRepository';
import { openRoute } from '@/navigation/openRoute';

import { notificationService } from '../model/notificationService';
import { reminderRepository } from '../model/reminderRepository';
import { syncReminders } from '../model/reminderSync';

const dependencies = {
  reminders: reminderRepository,
  notifications: notificationService,
  isEnabled: () => areRemindersEnabled(preferencesRepository),
};
const syncNow = () => syncReminders(dependencies, new Date());

// Com o app aberto, o lembrete aparece como banner. Tocar num lembrete (com o app aberto, em
// segundo plano ou fechado) abre o cartão dele.
function useOpenCardFromNotification(): void {
  useEffect(() => {
    notificationService.showWhileOpen();
    return notificationService.onReminderTapped((cardId) => {
      openRoute({ pathname: '/card/[cardId]', params: { cardId } });
    });
  }, []);
}

// Mantém as notificações iguais aos lembretes do banco (ao abrir o app, ao voltar do segundo plano
// e a cada mudança no banco) e abre o cartão do lembrete tocado.
export function useReminderSync(): void {
  useDataSync(syncNow, 'Falha ao agendar os lembretes.');
  useOpenCardFromNotification();
}
