import { Bell } from 'lucide-react-native';

import { PermissionSheet } from '@/components/PermissionSheet';
import { ptBR } from '@/i18n/pt-BR';

import { useNotificationPermissionViewModel } from '../viewmodel/useNotificationPermissionViewModel';

const text = ptBR.reminders.permission;

// Folha "Ative as notificações" (Figma "Pinny · 03 · Permissões"): aparece na primeira vez que
// um prazo é salvo com lembrete, antes do pedido do iOS.
export function NotificationPermissionScreen() {
  const vm = useNotificationPermissionViewModel();

  return (
    <PermissionSheet
      title={text.title}
      message={text.message}
      icon={Bell}
      tone="lavender"
      continueLabel={text.continue}
      notNowLabel={text.notNow}
      isAsking={vm.isAsking}
      onContinue={vm.allow}
      onNotNow={vm.dismiss}
    />
  );
}
