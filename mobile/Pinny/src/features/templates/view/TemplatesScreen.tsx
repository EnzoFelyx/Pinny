import { FileText } from 'lucide-react-native';
import { useCallback } from 'react';
import { ScrollView, Text, View } from 'react-native';

import { HighlightPanel } from '@/components/HighlightPanel';
import { SegmentedControl } from '@/components/SegmentedControl';
import { useDestructiveConfirm } from '@/hooks/useDestructiveConfirm';
import { ptBR } from '@/i18n/pt-BR';

import type { TemplateItem } from '../viewmodel/templateItems';
import { useTemplatesViewModel } from '../viewmodel/useTemplatesViewModel';
import { TemplateMenu } from './components/TemplateMenu';
import { TemplateRow } from './components/TemplateRow';
import { TemplatesSkeleton } from './components/TemplatesSkeleton';

const text = ptBR.templates;

// Aba Modelos (Figma "Modelos · Prontos" e "Meus modelos"): título, o controle segmentado e a
// lista do lado escolhido. Os modelos salvos nascem do "Salvar como modelo" no "…" do quadro.
export function TemplatesScreen() {
  const vm = useTemplatesViewModel();
  useDestructiveConfirm(vm.deleteRequest, {
    onConfirm: vm.confirmDelete,
    onCancel: vm.cancelDelete,
  });
  const { savedActions } = vm;
  const renderSaved = useCallback(
    (template: TemplateItem) => (
      <TemplateRow
        key={template.id}
        template={template}
        onOpen={vm.openTemplate}
        menu={
          <TemplateMenu
            templateId={template.id}
            accessibilityLabel={text.templateOptionsA11y(template.title)}
            actions={savedActions}
          />
        }
      />
    ),
    [savedActions, vm.openTemplate],
  );

  return (
    <View className="flex-1 bg-background">
      {/* "automatic" deixa o iOS somar a área segura e a altura da tab bar de vidro. */}
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerClassName="gap-[18px] px-6 pb-8 pt-2"
      >
        <View className="gap-1.5">
          <Text accessibilityRole="header" className="text-hero text-text-primary">
            {vm.title}
          </Text>
          <Text className="text-body text-text-secondary">{vm.subtitle}</Text>
        </View>

        <SegmentedControl
          options={vm.tabOptions}
          value={vm.tab}
          onChange={vm.changeTab}
          accessibilityLabel={text.tabsA11y}
        />

        {vm.tab === 'ready' ? (
          <View className="gap-3">
            <Text accessibilityRole="header" className="text-subtitle text-text-primary">
              {text.readySection}
            </Text>
            {vm.readyItems.map((template) => (
              <TemplateRow key={template.id} template={template} onOpen={vm.openTemplate} />
            ))}
          </View>
        ) : (
          <View className="gap-3">
            {vm.errorText ? (
              <Text accessibilityLiveRegion="polite" className="text-body text-alert">
                {vm.errorText}
              </Text>
            ) : null}
            {vm.isSavedLoading ? <TemplatesSkeleton /> : null}
            {vm.isSavedEmpty ? (
              // Figma "Meus modelos" vazio, sem o botão "Criar modelo": o modelo nasce de um
              // quadro (decisão do autor).
              <HighlightPanel
                icon={FileText}
                tone="lavender"
                title={text.savedEmptyTitle}
                message={text.savedEmptyMessage}
              />
            ) : null}
            {vm.savedItems.length > 0 ? (
              <Text accessibilityRole="header" className="text-subtitle text-text-primary">
                {text.savedSection}
              </Text>
            ) : null}
            {vm.savedItems.map(renderSaved)}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
