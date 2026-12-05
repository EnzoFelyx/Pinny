import { ScrollView, Text, View } from 'react-native';

import { labelToneClass } from '@/components/Chip';

import type { PreviewColumn } from '../../viewmodel/templateItems';

// Mesma largura das 3 colunas do Figma: com mais colunas, a prévia rola para o lado.
const MINI_COLUMN_CLASS = 'w-[100px] gap-2 rounded-[14px] bg-column-background p-2';

interface TemplateBoardPreviewProps {
  columns: readonly PreviewColumn[];
}

// "Como o quadro vem" (Figma "Modelos · Prévia"): as colunas em miniatura com os cartões de
// exemplo, cada coluna num acento. Cada coluna é lida inteira pelo leitor de tela.
export function TemplateBoardPreview({ columns }: TemplateBoardPreviewProps) {
  return (
    <View className="rounded-[20px] bg-surface p-2 shadow-card">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-2"
      >
        {columns.map((column) => (
          <View
            key={column.key}
            accessible
            accessibilityLabel={column.accessibilityLabel}
            className={MINI_COLUMN_CLASS}
          >
            <Text numberOfLines={1} className="px-1 text-label text-text-primary">
              {column.title}
            </Text>
            {column.cards.map((card) => (
              <View
                key={card.key}
                className={`rounded-[10px] px-2 py-1.5 ${labelToneClass[column.tone]}`}
              >
                <Text numberOfLines={2} className="text-tag text-text-primary">
                  {card.title}
                </Text>
              </View>
            ))}
            {column.moreText ? (
              <Text className="px-1 text-tag text-text-secondary">{column.moreText}</Text>
            ) : null}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
