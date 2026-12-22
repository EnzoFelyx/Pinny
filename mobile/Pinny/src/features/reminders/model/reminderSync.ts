import type { NotificationService } from './notificationService';
import { diffReminders, planReminders } from './reminderPlan';
import type { ReminderRepository } from './reminderRepository';

export interface ReminderSyncDependencies {
  reminders: ReminderRepository;
  notifications: NotificationService;
  // Lembretes ligados em Ajustes > Notificações. Desligados, nenhum cartão agenda aviso e os já
  // agendados são cancelados.
  isEnabled: () => Promise<boolean>;
}

// Deixa as notificações agendadas iguais aos lembretes do banco: agenda o que falta, reagenda o
// que mudou e cancela o que não vale mais (cartão apagado, arquivado, sem prazo, pasta
// arquivada, lembretes desligados...). Sem permissão, não faz nada. Devolve quantas notificações
// mudaram.
export async function syncReminders(
  { reminders, notifications, isEnabled }: ReminderSyncDependencies,
  now: Date,
): Promise<number> {
  if ((await notifications.getAccess()) !== 'granted') return 0;
  const [candidates, scheduled] = await Promise.all([
    (await isEnabled()) ? reminders.listCandidates() : [],
    notifications.listScheduled(),
  ]);
  const { cancel, schedule } = diffReminders(planReminders(candidates, now), scheduled);
  for (const cardId of cancel) await notifications.cancel(cardId);
  for (const reminder of schedule) await notifications.schedule(reminder);
  return cancel.length + schedule.length;
}
