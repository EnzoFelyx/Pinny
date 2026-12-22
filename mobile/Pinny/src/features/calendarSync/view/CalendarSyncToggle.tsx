import { ToggleCard } from '@/components/ToggleCard';
import { useDestructiveConfirm } from '@/hooks/useDestructiveConfirm';

import { useCalendarSyncToggle } from '../viewmodel/useCalendarSyncToggle';

// "Sincronizar com a agenda do celular" (pé da Agenda e Ajustes), num cartão claro, com os
// alertas de acesso negado e de desligar.
export function CalendarSyncToggle() {
  const vm = useCalendarSyncToggle();
  useDestructiveConfirm(vm.alert, {
    onConfirm: vm.confirmAlert,
    onSecondary: vm.keepEvents,
    onCancel: vm.cancelAlert,
  });

  return (
    <ToggleCard
      label={vm.label}
      hint={vm.hint}
      value={vm.value}
      onValueChange={vm.change}
      errorText={vm.errorText}
    />
  );
}
