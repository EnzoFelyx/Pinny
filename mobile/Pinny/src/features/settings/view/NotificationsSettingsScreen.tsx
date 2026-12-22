import { Bell } from 'lucide-react-native';
import { Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { SettingsRow } from '@/components/SettingsRow';

import { useNotificationsSettingsViewModel } from '../viewmodel/useNotificationsSettingsViewModel';
import { SettingsPage } from './components/SettingsPage';

// Ajustes > Notificações (Figma "Pinny · 07 · Ajustes"): liga e desliga os lembretes dos cartões
// e ajuda quem não recebe os avisos.
export function NotificationsSettingsScreen() {
  const vm = useNotificationsSettingsViewModel();

  return (
    <SettingsPage title={vm.title} subtitle={vm.subtitle} onBack={vm.goBack}>
      <View className="gap-3">
        <SettingsRow
          icon={Bell}
          tone="lavender"
          title={vm.remindersLabel}
          description={vm.remindersHint}
          value={vm.remindersOn}
          onValueChange={vm.changeReminders}
        />
        {vm.errorText ? (
          <Text accessibilityLiveRegion="polite" className="text-body text-alert">
            {vm.errorText}
          </Text>
        ) : null}
        <View className="gap-2 rounded-[20px] bg-lavender p-4">
          <Text className="text-card-title text-text-primary">{vm.helpTitle}</Text>
          <Text className="text-body text-text-primary">{vm.helpMessage}</Text>
          <Button
            label={vm.openSettingsLabel}
            variant="secondary"
            onPress={vm.openSystemSettings}
          />
        </View>
      </View>
    </SettingsPage>
  );
}
