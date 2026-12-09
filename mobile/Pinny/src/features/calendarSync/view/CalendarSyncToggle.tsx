import { Text, View } from 'react-native';

import { ToggleRow } from '@/components/ToggleRow';
import { useDestructiveConfirm } from '@/hooks/useDestructiveConfirm';

import { useCalendarSyncToggle } from '../viewmodel/useCalendarSyncToggle';

// Pé da Agenda (Figma "Agenda · Visão mensal"): "Sincronizar com a agenda do celular", num
// cartão claro, com os alertas de acesso negado e de desligar.
export function CalendarSyncToggle() {
  const vm = useCalendarSyncToggle();
  useDestructiveConfirm(vm.alert, {
    onConfirm: vm.confirmAlert,
    onSecondary: vm.keepEvents,
    onCancel: vm.cancelAlert,
  });

  return (
    <View className="gap-2 rounded-[24px] bg-surface px-4 py-3 shadow-card">
      <ToggleRow label={vm.label} hint={vm.hint} value={vm.value} onValueChange={vm.change} />
      {vm.errorText ? (
        <Text accessibilityLiveRegion="polite" className="text-body text-alert">
          {vm.errorText}
        </Text>
      ) : null}
    </View>
  );
}
