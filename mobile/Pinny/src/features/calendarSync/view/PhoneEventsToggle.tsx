import { ChevronRight } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import { ToggleRow } from '@/components/ToggleRow';
import { useDestructiveConfirm } from '@/hooks/useDestructiveConfirm';
import { colors } from '@/theme';

import { usePhoneEventsToggle } from '../viewmodel/usePhoneEventsToggle';

const CHEVRON_SIZE = 18;

// Pé da Agenda: "Mostrar eventos do celular" e, ligado, a linha "Calendários · 3 de 5", que abre a
// escolha dos calendários.
export function PhoneEventsToggle() {
  const vm = usePhoneEventsToggle();
  useDestructiveConfirm(vm.alert, { onConfirm: vm.openSettings, onCancel: vm.closeAlert });

  return (
    <View className="gap-2 rounded-[24px] bg-surface px-4 py-3 shadow-card">
      <ToggleRow label={vm.label} hint={vm.hint} value={vm.value} onValueChange={vm.change} />
      {vm.calendars ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={vm.calendars.accessibilityLabel}
          onPress={vm.openCalendars}
          className="min-h-11 flex-row items-center justify-between border-t border-border pt-2 active:opacity-60"
        >
          <Text className="text-label text-text-primary">{vm.calendars.label}</Text>
          <View className="flex-row items-center gap-1">
            <Text className="text-body text-text-secondary">{vm.calendars.value}</Text>
            <ChevronRight size={CHEVRON_SIZE} color={colors.textSecondary} />
          </View>
        </Pressable>
      ) : null}
    </View>
  );
}
