import { Archive } from 'lucide-react-native';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Column } from '@/components/Column';
import { ScreenHeader } from '@/components/ScreenHeader';
import { COLUMN_GAP, useBoardColumnLayout } from '@/hooks/useBoardColumnLayout';
import { colors } from '@/theme';

import { useReadOnlyBoardViewModel } from '../viewmodel/useReadOnlyBoardViewModel';
import { boardRenameLabels } from './components/BoardMenu';

const SCREEN_GUTTER = 24;
const NOTICE_ICON_SIZE = 18;

interface ReadOnlyBoardScreenProps {
  boardId: string;
}

// Quadro de uma pasta arquivada: as colunas lado a lado, como no quadro, só para ver. No topo, o
// aviso de que a pasta está arquivada e o "Desarquivar pasta".
export function ReadOnlyBoardScreen({ boardId }: ReadOnlyBoardScreenProps) {
  const vm = useReadOnlyBoardViewModel(boardId);
  const { columnWidth, snapInterval } = useBoardColumnLayout();
  // Largura vem da tela em tempo de execução: caso permitido de style (REGRAS.md, regra 5).
  const columnStyle = { width: columnWidth };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.screen}>
      <ScreenHeader
        title={vm.title}
        subtitle={vm.subtitle}
        isLoading={vm.isLoading}
        errorText={vm.errorText}
        onBack={vm.goBack}
        renameLabels={boardRenameLabels}
        renderMenu={() => null}
      />
      {vm.isLoading ? null : (
        <>
          <View className="mx-6 mb-4 gap-3 rounded-[20px] bg-secondary p-4">
            <View accessible className="flex-row items-start gap-2">
              <Archive size={NOTICE_ICON_SIZE} color={colors.onSecondary} />
              <Text className="flex-1 text-body text-text-primary">{vm.notice}</Text>
            </View>
            <Button label={vm.unarchiveLabel} onPress={vm.unarchiveFolder} />
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={snapInterval}
            decelerationRate="fast"
            contentContainerStyle={styles.columnsRow}
          >
            {vm.columns.map((column) => (
              <ScrollView key={column.id} style={columnStyle} showsVerticalScrollIndicator={false}>
                <Column
                  title={column.title}
                  cardCount={column.cards.length}
                  isReadOnly
                  emptyMessage={column.emptyMessage}
                >
                  {column.cards.map((card) => (
                    <Card
                      key={card.id}
                      title={card.title}
                      accessibilityLabel={card.accessibilityLabel}
                      labels={card.labels}
                      priority={card.priority}
                      deadline={card.deadline}
                      isCompleted={card.isCompleted}
                      checklistText={card.checklistText}
                      thumbnail={card.thumbnail}
                    />
                  ))}
                </Column>
              </ScrollView>
            ))}
          </ScrollView>
        </>
      )}
    </SafeAreaView>
  );
}

// SafeAreaView não aceita className; o espaço entre colunas vem do mesmo token do quadro
// (REGRAS.md, regra 5).
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  columnsRow: { gap: COLUMN_GAP, paddingHorizontal: SCREEN_GUTTER, paddingBottom: 12 },
});
