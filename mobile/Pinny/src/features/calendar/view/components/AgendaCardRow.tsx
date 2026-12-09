import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';

import { labelToneClass } from '@/components/Chip';
import { deadlineStyle } from '@/components/DeadlineChip';

import type { AgendaCardItem } from '../../viewmodel/agendaItems';

interface AgendaCardRowProps {
  card: AgendaCardItem;
  hint: string;
  onOpen: (cardId: string) => void;
}

// Cartão na lista do dia (Figma "Agenda"): o horário, o título e onde ele está, no tom do estado
// do prazo (o mesmo do chip). Texto sempre escuro sobre o pastel. Tocar abre o cartão.
export const AgendaCardRow = memo(function AgendaCardRow({
  card,
  hint,
  onOpen,
}: AgendaCardRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={card.accessibilityLabel}
      accessibilityHint={hint}
      onPress={() => onOpen(card.id)}
      className={`flex-row items-center gap-3 rounded-[18px] px-4 py-3 active:opacity-70 ${labelToneClass[deadlineStyle[card.status].tone]}`}
    >
      <Text className="min-w-[44px] text-card-title text-text-primary">{card.timeText}</Text>
      <View className="flex-1 gap-0.5">
        <Text numberOfLines={2} className="text-card-title text-text-primary">
          {card.title}
        </Text>
        <Text numberOfLines={1} className="text-caption text-text-primary">
          {card.meta}
        </Text>
      </View>
    </Pressable>
  );
});
