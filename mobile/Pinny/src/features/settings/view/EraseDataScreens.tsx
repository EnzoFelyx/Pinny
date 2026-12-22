import { Check } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { HighlightPanel } from '@/components/HighlightPanel';
import { PageHeader } from '@/components/PageHeader';
import { SheetLayout } from '@/components/SheetLayout';
import { colors } from '@/theme';

import { useEraseDataViewModel } from '../viewmodel/useEraseDataViewModel';

// Folha "Apagar todos os meus dados?" (Figma "Pinny · 07 · Ajustes"): confirmação clara, com o
// botão de apagar em destaque e "Cancelar" ao lado, sem esconder a saída (CLAUDE.md, regra 9).
export function EraseDataConfirmScreen() {
  const vm = useEraseDataViewModel();

  return (
    <SheetLayout title={vm.title} bottomSpace="roomy">
      <Text className="text-body text-text-secondary">{vm.message}</Text>
      {vm.errorText ? (
        <Text accessibilityLiveRegion="polite" className="text-body text-alert">
          {vm.errorText}
        </Text>
      ) : null}
      <View className="gap-3">
        <Button
          label={vm.confirmLabel}
          variant="danger"
          disabled={vm.isErasing}
          onPress={vm.confirm}
        />
        <Button
          label={vm.cancelLabel}
          variant="ghost"
          disabled={vm.isErasing}
          onPress={vm.cancel}
        />
      </View>
    </SheetLayout>
  );
}

// Tela de sucesso do apagar (Figma "Apagar dados, sucesso").
export function EraseDataDoneScreen() {
  const vm = useEraseDataViewModel();

  return (
    // SafeAreaView não aceita className (REGRAS.md, regra 5).
    <SafeAreaView edges={['top', 'bottom']} style={styles.screen}>
      <View className="gap-6 px-6 pt-4">
        <PageHeader title={vm.doneScreenTitle} subtitle={vm.doneScreenSubtitle} />
        <HighlightPanel icon={Check} tone="mint" title={vm.doneTitle} message={vm.doneMessage} />
        <Button label={vm.goHomeLabel} onPress={vm.goHome} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
});
