import type { NotificationAccess, NotificationService } from './notificationService';

export type { NotificationAccess, NotificationService };

// Na web não há lembretes: a folha do prazo avisa, como quando as notificações estão desligadas.
export const notificationService: NotificationService = {
  getAccess: () => Promise.resolve('denied'),
  requestAccess: () => Promise.resolve(false),
  listScheduled: () => Promise.resolve([]),
  schedule: () => Promise.resolve(),
  cancel: () => Promise.resolve(),
  showWhileOpen: () => undefined,
  onReminderTapped: () => () => undefined,
  openSettings: () => Promise.resolve(),
};
