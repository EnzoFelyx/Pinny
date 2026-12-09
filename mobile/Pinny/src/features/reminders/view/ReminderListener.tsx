import { useReminderSync } from '../viewmodel/useReminderSync';

// Sem interface própria: agenda os lembretes do banco como notificações e abre o cartão quando
// um lembrete é tocado. Montado uma vez, no layout raiz.
export function ReminderListener() {
  useReminderSync();
  return null;
}
