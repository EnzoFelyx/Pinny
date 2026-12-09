import { Pressable, Text, View } from 'react-native';

import type { AgendaWeekDay } from '../../viewmodel/agendaItems';
import { EventDots } from './EventDots';

const dayClass = {
  selected: 'bg-lavender',
  default: 'bg-surface',
} as const;
// No lavanda do dia escolhido, os textos ficam mais escuros para passar de 4,5:1 (o roxo vira
// onSecondary e a inicial, textPrimary).
const numberClass = {
  today: 'text-subtitle text-primary',
  todaySelected: 'text-subtitle text-on-secondary',
  default: 'text-subtitle text-text-primary',
} as const;
const initialClass = {
  selected: 'text-caption text-text-primary',
  default: 'text-caption text-text-secondary',
} as const;
// A bolinha marca os dias com prazo; sem prazo, o espaço continua (os dias não pulam).
const dotClass = {
  visible: 'bg-primary',
  hidden: 'bg-transparent',
} as const;

interface WeekStripProps {
  days: readonly AgendaWeekDay[];
  onSelectDay: (date: Date) => void;
}

// Faixa da semana (Figma "Agenda · Visão semanal"): os 7 dias, o escolhido em lavanda, hoje com o
// número em roxo, uma bolinha roxa nos dias com prazo e as dos eventos do iPhone, na cor de cada
// calendário.
export function WeekStrip({ days, onSelectDay }: WeekStripProps) {
  return (
    <View className="flex-row gap-1.5">
      {days.map((day) => (
        <Pressable
          key={day.key}
          accessibilityRole="button"
          accessibilityLabel={day.accessibilityLabel}
          accessibilityState={{ selected: day.isSelected }}
          onPress={() => onSelectDay(day.date)}
          className={`min-h-[64px] flex-1 items-center justify-center gap-0.5 rounded-[16px] py-2 active:opacity-60 ${dayClass[day.isSelected ? 'selected' : 'default']}`}
        >
          <Text className={initialClass[day.isSelected ? 'selected' : 'default']}>
            {day.initial}
          </Text>
          <Text
            className={
              numberClass[day.isToday ? (day.isSelected ? 'todaySelected' : 'today') : 'default']
            }
          >
            {day.dayNumber}
          </Text>
          <View className="flex-row gap-0.5">
            <View
              className={`h-1.5 w-1.5 rounded-full ${dotClass[day.hasCards ? 'visible' : 'hidden']}`}
            />
            <EventDots colors={day.eventColors} />
          </View>
        </Pressable>
      ))}
    </View>
  );
}
