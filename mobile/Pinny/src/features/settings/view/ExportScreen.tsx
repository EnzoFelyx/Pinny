import { Download } from 'lucide-react-native';
import { Text } from 'react-native';

import { Button } from '@/components/Button';
import { HighlightPanel } from '@/components/HighlightPanel';

import { useExportViewModel } from '../viewmodel/useExportViewModel';
import { SettingsPage } from './components/SettingsPage';

// Ajustes > Exportar dados (Figma "Pinny · 07 · Ajustes").
export function ExportScreen() {
  const vm = useExportViewModel();

  return (
    <SettingsPage title={vm.title} onBack={vm.goBack}>
      <HighlightPanel
        icon={Download}
        tone="babyBlue"
        title={vm.panelTitle}
        message={vm.panelMessage}
      />
      {vm.errorText ? (
        <Text accessibilityLiveRegion="polite" className="text-body text-alert">
          {vm.errorText}
        </Text>
      ) : null}
      <Button label={vm.actionLabel} disabled={vm.isExporting} onPress={vm.exportData} />
    </SettingsPage>
  );
}
