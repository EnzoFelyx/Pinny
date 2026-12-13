import { Archive, CircleCheckBig, ListChecks, Sparkles } from 'lucide-react-native';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HighlightPanel } from '@/components/HighlightPanel';
import { ScreenHeader } from '@/components/ScreenHeader';
import { ptBR } from '@/i18n/pt-BR';
import { colors } from '@/theme';

import { useAutomationsViewModel } from '../viewmodel/useAutomationsViewModel';
import { RuleRow } from './components/RuleRow';

const text = ptBR.automations;

interface AutomationsScreenProps {
  columnId: string;
}

// Automações da coluna (Figma "Pinny · 06 · Automações"), aberta pelo "…" da coluna. Sem skeleton
// (decisão do autor): só lê a coluna e o nome do quadro, do banco local.
export function AutomationsScreen({ columnId }: AutomationsScreenProps) {
  const vm = useAutomationsViewModel(columnId);
  const { automation } = vm;
  // O título é fixo (não renomeia).
  const titleLabels = { action: vm.title, hint: '', input: vm.title };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.screen}>
      <ScreenHeader
        title={vm.title}
        subtitle={vm.subtitle}
        isLoading={false}
        errorText={vm.errorText}
        onBack={vm.goBack}
        renameLabels={titleLabels}
        renderMenu={() => null}
      />
      {automation ? (
        <ScrollView contentContainerClassName="gap-3 px-6 pb-6">
          <RuleRow
            icon={CircleCheckBig}
            tone="lavender"
            title={text.doneColumn}
            hint={text.doneColumnHint}
            value={automation.isDone}
            onValueChange={vm.setDone}
          />

          <Text accessibilityRole="header" className="mt-5 text-subtitle text-text-primary">
            {text.rulesTitle}
          </Text>
          {automation.isDone ? (
            <>
              <RuleRow
                icon={ListChecks}
                tone="mint"
                title={text.checklistRule}
                hint={vm.checklistHint}
                value={automation.autoCheckChecklist}
                onValueChange={vm.setAutoCheckChecklist}
              />
              <RuleRow
                icon={Archive}
                tone="butter"
                title={text.archiveRule}
                hint={vm.archiveHint}
                value={automation.archiveAfterDays !== null}
                onValueChange={vm.setArchiveEnabled}
                onPress={vm.openArchiveDays}
                pressHint={text.archiveRuleHint}
              />
              <View className="px-1">
                <Text className="text-caption text-text-secondary">{text.archiveNote}</Text>
              </View>
            </>
          ) : (
            <HighlightPanel
              icon={Sparkles}
              tone="lavender"
              title={text.emptyTitle}
              message={text.emptyMessage}
            />
          )}
        </ScrollView>
      ) : null}
    </SafeAreaView>
  );
}

// SafeAreaView não aceita className (REGRAS.md, regra 5).
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
});
