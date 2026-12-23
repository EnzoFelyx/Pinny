import { Bell, Download, FileText, ShieldCheck, StickyNote, Trash2 } from 'lucide-react-native';
import { View } from 'react-native';

import { SettingsRow } from '@/components/SettingsRow';
import { ToggleCard } from '@/components/ToggleCard';
import { DEVICE_FEATURES } from '@/constants/deviceFeatures';
import { CalendarSyncToggle } from '@/features/calendarSync/view/CalendarSyncToggle';

import { useSettingsViewModel } from '../viewmodel/useSettingsViewModel';
import { DeveloperTools } from './components/DeveloperTools';
import { SettingsPage } from './components/SettingsPage';

// Aba Ajustes (Figma "Pinny · 07 · Ajustes", tela "Ajustes"). Calendário e "Desfazer ao
// chacoalhar" ficam logo abaixo de Notificações (decisão do autor, 2026-12-21).
export function SettingsScreen() {
  const vm = useSettingsViewModel();
  const { labels, open, shake } = vm;

  return (
    <SettingsPage title={vm.title} subtitle={vm.subtitle}>
      <View className="gap-2">
        {DEVICE_FEATURES.notifications ? (
          <SettingsRow
            icon={Bell}
            tone="lavender"
            title={labels.notifications}
            onPress={open.notifications}
          />
        ) : null}
        {DEVICE_FEATURES.calendar ? <CalendarSyncToggle /> : null}
        {DEVICE_FEATURES.shake ? (
          <ToggleCard
            label={shake.label}
            hint={shake.hint}
            value={shake.value}
            onValueChange={shake.change}
            errorText={shake.errorText}
          />
        ) : null}
        <SettingsRow icon={StickyNote} tone="mint" title={labels.about} onPress={open.about} />
        <SettingsRow
          icon={ShieldCheck}
          tone="babyBlue"
          title={labels.privacy}
          onPress={open.privacy}
        />
        <SettingsRow icon={FileText} tone="lavender" title={labels.terms} onPress={open.terms} />
        <SettingsRow
          icon={FileText}
          tone="butter"
          title={labels.licenses}
          onPress={open.licenses}
        />
        <SettingsRow icon={Download} tone="mint" title={labels.export} onPress={open.export} />
        <SettingsRow
          icon={Trash2}
          tone="peach"
          title={labels.erase}
          isDanger
          onPress={open.erase}
        />
      </View>
      <DeveloperTools />
    </SettingsPage>
  );
}
