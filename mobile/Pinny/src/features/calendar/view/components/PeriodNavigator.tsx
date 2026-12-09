import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import { colors } from '@/theme';

const ICON_SIZE = 20;

interface PeriodNavigatorProps {
  title: string;
  previousA11y: string;
  nextA11y: string;
  onPrevious: () => void;
  onNext: () => void;
}

// "‹ Maio de 2026 ›" (Figma "Agenda"): as setas andam um mês ou uma semana. Cada seta tem área de
// toque de 44pt e o nome da ação para o leitor de tela; o título é anunciado quando muda.
export function PeriodNavigator({
  title,
  previousA11y,
  nextA11y,
  onPrevious,
  onNext,
}: PeriodNavigatorProps) {
  return (
    <View className="flex-row items-center justify-between">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={previousA11y}
        onPress={onPrevious}
        className="h-11 w-11 items-center justify-center rounded-full active:opacity-60"
      >
        <ChevronLeft size={ICON_SIZE} color={colors.primary} />
      </Pressable>
      <Text
        accessibilityRole="header"
        accessibilityLiveRegion="polite"
        className="flex-1 text-center text-subtitle text-text-primary"
      >
        {title}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={nextA11y}
        onPress={onNext}
        className="h-11 w-11 items-center justify-center rounded-full active:opacity-60"
      >
        <ChevronRight size={ICON_SIZE} color={colors.primary} />
      </Pressable>
    </View>
  );
}
