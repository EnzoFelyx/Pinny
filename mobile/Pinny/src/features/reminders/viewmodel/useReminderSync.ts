import { useEffect } from 'react';
import { AppState } from 'react-native';

import { REMINDER_SYNC_DELAY_MS } from '@/constants/limits';
import { subscribeToDataChanges } from '@/db/changes';
import { openRoute } from '@/navigation/openRoute';

import { notificationService } from '../model/notificationService';
import { reminderRepository } from '../model/reminderRepository';
import { syncReminders } from '../model/reminderSync';

const dependencies = { reminders: reminderRepository, notifications: notificationService };

// Mantém as notificações iguais aos lembretes do banco: ao abrir o app, ao voltar do segundo plano
// e a cada mudança no banco (juntando mudanças seguidas). Uma sincronização por vez: o que mudar
// durante uma roda logo depois dela.
function useKeepRemindersInSync(): void {
  useEffect(() => {
    let isRunning = false;
    let isPending = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const run = async () => {
      if (isRunning) {
        isPending = true;
        return;
      }
      isRunning = true;
      try {
        await syncReminders(dependencies, new Date());
      } catch (error: unknown) {
        console.warn('Falha ao agendar os lembretes.', error);
      } finally {
        isRunning = false;
        if (isPending) {
          isPending = false;
          void run();
        }
      }
    };
    const runSoon = () => {
      if (timer !== null) clearTimeout(timer);
      timer = setTimeout(() => void run(), REMINDER_SYNC_DELAY_MS);
    };

    void run();
    const unsubscribe = subscribeToDataChanges(runSoon);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void run();
    });
    return () => {
      if (timer !== null) clearTimeout(timer);
      unsubscribe();
      subscription.remove();
    };
  }, []);
}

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

export function useReminderSync(): void {
  useKeepRemindersInSync();
  useOpenCardFromNotification();
}
