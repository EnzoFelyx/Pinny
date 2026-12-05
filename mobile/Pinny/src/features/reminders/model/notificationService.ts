import * as Notifications from 'expo-notifications';
import { Linking } from 'react-native';

import { type PlannedReminder, reminderFingerprint, type ScheduledReminder } from './reminderPlan';

// Prefixo dos ids das notificações de lembrete (o resto é o id do cartão): separa os lembretes de
// qualquer outra notificação que o app venha a ter.
const REMINDER_PREFIX = 'reminder:';

export type NotificationAccess = 'granted' | 'denied' | 'undetermined';

// Notificações locais do aparelho (expo-notifications), atrás de uma interface para os testes.
// Nada sai do celular: não há push nem servidor.
export interface NotificationService {
  getAccess(): Promise<NotificationAccess>;
  // Mostra o pedido do sistema. true = liberado.
  requestAccess(): Promise<boolean>;
  listScheduled(): Promise<ScheduledReminder[]>;
  schedule(reminder: PlannedReminder): Promise<void>;
  cancel(cardId: string): Promise<void>;
  // Com o app aberto, o lembrete aparece como banner (sem número no ícone).
  showWhileOpen(): void;
  // Avisa o id do cartão quando um lembrete é tocado, inclusive o que abriu o app fechado.
  // Devolve a função que para de ouvir.
  onReminderTapped(listener: (cardId: string) => void): () => void;
  // Ajustes do iPhone, na página do Pinny (para religar as notificações).
  openSettings(): Promise<void>;
}

function toAccess(status: Notifications.PermissionStatus): NotificationAccess {
  if (status === Notifications.PermissionStatus.GRANTED) return 'granted';
  if (status === Notifications.PermissionStatus.DENIED) return 'denied';
  return 'undetermined';
}

function stringField(data: unknown, field: string): string | null {
  if (typeof data !== 'object' || data === null || !(field in data)) return null;
  const value: unknown = (data as Record<string, unknown>)[field];
  return typeof value === 'string' ? value : null;
}

// Id do cartão de uma notificação tocada (null = não é um lembrete do Pinny).
export function cardIdOfNotification(data: unknown): string | null {
  return stringField(data, 'cardId');
}

export const notificationService: NotificationService = {
  async getAccess() {
    const permission = await Notifications.getPermissionsAsync();
    return toAccess(permission.status);
  },

  async requestAccess() {
    const permission = await Notifications.requestPermissionsAsync({
      ios: { allowAlert: true, allowSound: true, allowBadge: false },
    });
    return permission.granted;
  },

  async listScheduled() {
    const requests = await Notifications.getAllScheduledNotificationsAsync();
    return requests
      .filter((request) => request.identifier.startsWith(REMINDER_PREFIX))
      .map((request) => ({
        cardId: request.identifier.slice(REMINDER_PREFIX.length),
        fingerprint: stringField(request.content.data, 'fingerprint') ?? '',
      }));
  },

  async schedule(reminder) {
    await Notifications.scheduleNotificationAsync({
      identifier: `${REMINDER_PREFIX}${reminder.cardId}`,
      content: {
        title: reminder.title,
        body: reminder.body,
        sound: true,
        data: { cardId: reminder.cardId, fingerprint: reminderFingerprint(reminder) },
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: reminder.fireAt },
    });
  },

  async cancel(cardId) {
    await Notifications.cancelScheduledNotificationAsync(`${REMINDER_PREFIX}${cardId}`);
  },

  showWhileOpen() {
    Notifications.setNotificationHandler({
      handleNotification: () =>
        Promise.resolve({
          shouldShowBanner: true,
          shouldShowList: true,
          shouldPlaySound: true,
          shouldSetBadge: false,
        }),
    });
  },

  onReminderTapped(listener) {
    const handle = (response: Notifications.NotificationResponse) => {
      const cardId = cardIdOfNotification(response.notification.request.content.data);
      if (cardId) listener(cardId);
    };
    // O toque que abriu o app fechado chega antes de alguém ouvir: é lido uma vez e apagado, para
    // não abrir o cartão de novo.
    const lastResponse = Notifications.getLastNotificationResponse();
    if (lastResponse) {
      Notifications.clearLastNotificationResponse();
      handle(lastResponse);
    }
    const subscription = Notifications.addNotificationResponseReceivedListener(handle);
    return () => subscription.remove();
  },

  openSettings() {
    return Linking.openSettings();
  },
};
