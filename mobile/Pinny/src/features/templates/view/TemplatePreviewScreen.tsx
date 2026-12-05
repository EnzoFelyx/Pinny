import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { HighlightPanel } from '@/components/HighlightPanel';
import { ScreenHeader } from '@/components/ScreenHeader';
import { colors } from '@/theme';

import { useTemplatePreviewViewModel } from '../viewmodel/useTemplatePreviewViewModel';
import { TemplateBoardPreview } from './components/TemplateBoardPreview';
import { templateIcons } from './templateAppearance';

interface TemplatePreviewScreenProps {
  templateId: string;
}

// Prévia do modelo (Figma "Modelos · Prévia · Viagem"): o bloco do modelo no acento dele, "Como o
// quadro vem" com as colunas em miniatura, as etiquetas (nos salvos) e "Usar este modelo" no pé.
export function TemplatePreviewScreen({ templateId }: TemplatePreviewScreenProps) {
  const vm = useTemplatePreviewViewModel(templateId);
  const { preview } = vm;
  const Icon = preview ? templateIcons[preview.icon] : null;
  // O título é fixo (não renomeia).
  const titleLabels = { action: preview?.title ?? '', hint: '', input: preview?.title ?? '' };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.screen}>
      <ScreenHeader
        title={preview?.title ?? ''}
        subtitle={vm.subtitle}
        isLoading={vm.isLoading}
        errorText={vm.errorText}
        onBack={vm.goBack}
        renameLabels={titleLabels}
        renderMenu={() => null}
      />
      {preview && Icon ? (
        <>
          <ScrollView contentContainerClassName="gap-6 px-6 pb-6">
            <HighlightPanel
              icon={Icon}
              tone={preview.color}
              title={preview.headline}
              message={preview.details}
            />

            <View className="gap-3">
              <Text accessibilityRole="header" className="text-subtitle text-text-primary">
                {vm.howItComes}
              </Text>
              <TemplateBoardPreview columns={preview.columns} />
            </View>

            {preview.labels.length > 0 ? (
              <View className="gap-3">
                <Text accessibilityRole="header" className="text-subtitle text-text-primary">
                  {vm.labelsTitle}
                </Text>
                <View className="flex-row flex-wrap gap-2">
                  {preview.labels.map((label) => (
                    <Chip key={label.key} label={label.name} tone={label.color} />
                  ))}
                </View>
              </View>
            ) : null}
          </ScrollView>
          <View className="px-6 pb-2 pt-3">
            <Button label={vm.useLabel} onPress={vm.useTemplate} />
          </View>
        </>
      ) : null}
    </SafeAreaView>
  );
}

// SafeAreaView não aceita className (REGRAS.md, regra 5).
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
});
