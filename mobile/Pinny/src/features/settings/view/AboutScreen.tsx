import { FileText, StickyNote } from 'lucide-react-native';
import { Text, View } from 'react-native';

import { HighlightPanel } from '@/components/HighlightPanel';
import { SettingsRow } from '@/components/SettingsRow';

import { useAboutViewModel } from '../viewmodel/useAboutViewModel';
import { SettingsPage } from './components/SettingsPage';

// Ajustes > Sobre o Pinny (CLAUDE.md, seção 12, regra 16): mensagem do app, desenvolvedor, contato
// e versão, e a linha das licenças.
export function AboutScreen() {
  const vm = useAboutViewModel();

  return (
    <SettingsPage title={vm.title} onBack={vm.goBack}>
      <HighlightPanel
        icon={StickyNote}
        tone="lavender"
        title={vm.panelTitle}
        message={vm.panelMessage}
      />
      <View className="gap-1 px-1">
        {vm.details.map((detail) => (
          <Text
            key={detail.label}
            accessibilityLabel={`${detail.label}: ${detail.value}`}
            className="text-center text-body text-text-secondary"
          >
            {detail.value}
          </Text>
        ))}
      </View>
      <SettingsRow
        icon={FileText}
        tone="lavender"
        title={vm.licensesTitle}
        description={vm.licensesHint}
        onPress={vm.openLicenses}
      />
    </SettingsPage>
  );
}
