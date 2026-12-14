import { Host, Picker, Text as SwiftText } from '@expo/ui/swift-ui';
import { environment, pickerStyle, tag, tint } from '@expo/ui/swift-ui/modifiers';
import { Archive } from 'lucide-react-native';
import { Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { SheetLayout } from '@/components/SheetLayout';
import { colors } from '@/theme';

import { useArchiveDaysViewModel } from '../viewmodel/useArchiveDaysViewModel';

const wheelModifiers = [pickerStyle('wheel'), environment('locale', 'pt_BR'), tint(colors.primary)];

interface ArchiveDaysScreenProps {
  columnId: string;
}

// Folha "Arquivar concluídos após" (Figma "Automações · Arquivar concluídos após"): a roleta nativa
// do iOS com 1 a 30 dias e "Salvar regra".
export function ArchiveDaysScreen({ columnId }: ArchiveDaysScreenProps) {
  const vm = useArchiveDaysViewModel(columnId);

  return (
    <SheetLayout title={vm.title} icon={Archive} bottomSpace="roomy">
      <Text className="text-body text-text-secondary">{vm.description}</Text>
      {vm.days !== null ? (
        <View className="rounded-[20px] bg-background">
          <Host matchContents={{ vertical: true }}>
            <Picker
              label={vm.pickerLabel}
              selection={vm.days}
              onSelectionChange={vm.changeDays}
              modifiers={wheelModifiers}
            >
              {vm.options.map((option) => (
                <SwiftText key={option.value} modifiers={[tag(option.value)]}>
                  {option.label}
                </SwiftText>
              ))}
            </Picker>
          </Host>
        </View>
      ) : null}
      {vm.errorText ? (
        <Text accessibilityLiveRegion="polite" className="text-body text-alert">
          {vm.errorText}
        </Text>
      ) : null}
      <Button label={vm.submitLabel} onPress={vm.save} disabled={vm.days === null} />
    </SheetLayout>
  );
}
