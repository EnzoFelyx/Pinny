import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';

import { labelToneClass } from '@/components/Chip';
import { deadlineStyle } from '@/components/DeadlineChip';

import type { AgendaDayCell } from '../../viewmodel/agendaItems';
import { EventDots } from './EventDots';

// Número do dia: escolhido em lavanda; hoje em roxo (no lavanda, o roxo escuro onSecondary, para
// passar de 4,5:1); dias dos meses vizinhos mais apagados.
const numberClass = {
  selected: 'bg-lavender',
  default: '',
} as const;
const numberTextClass = {
  today: 'text-label text-primary',
  todaySelected: 'text-label text-on-secondary',
  outside: 'text-body text-text-secondary',
  default: 'text-body text-text-primary',
} as const;

interface MonthGridProps {
  weekdayHeaders: readonly { key: string; initial: string }[];
  weeks: readonly (readonly AgendaDayCell[])[];
  onSelectDay: (date: Date) => void;
}

const DayCell = memo(function DayCell({
  cell,
  onSelectDay,
}: {
  cell: AgendaDayCell;
  onSelectDay: (date: Date) => void;
}) {
  const textKey = cell.isToday
    ? cell.isSelected
      ? 'todaySelected'
      : 'today'
    : cell.isOutside
      ? 'outside'
      : 'default';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={cell.accessibilityLabel}
      accessibilityState={{ selected: cell.isSelected }}
      onPress={() => onSelectDay(cell.date)}
      // Altura fixa, com lugar para o número, os pontinhos dos eventos do iPhone, o mini post-it e
      // o "+N": todas as semanas ficam do mesmo tamanho, com ou sem prazo.
      className="h-[80px] flex-1 items-center gap-0.5 pt-1 active:opacity-60"
    >
      <View
        className={`h-8 w-8 items-center justify-center rounded-full ${numberClass[cell.isSelected ? 'selected' : 'default']}`}
      >
        <Text className={numberTextClass[textKey]}>{cell.dayNumber}</Text>
      </View>
      <EventDots colors={cell.eventColors} />
      {cell.chip ? (
        <View
          className={`max-w-full rounded-[8px] px-1 ${labelToneClass[deadlineStyle[cell.chip.status].tone]}`}
        >
          {/* "10h30" é o mais largo: cabe na coluna; se não couber (fonte grande), encolhe. */}
          <Text numberOfLines={1} adjustsFontSizeToFit className="text-tag text-text-primary">
            {cell.chip.text}
          </Text>
        </View>
      ) : null}
      {cell.moreText ? (
        <Text numberOfLines={1} className="text-tag text-text-secondary">
          {cell.moreText}
        </Text>
      ) : null}
    </Pressable>
  );
});

// Grade do mês (Figma "Agenda · Visão mensal"), de domingo a sábado. Cada dia com prazo mostra um
// mini post-it com o horário do primeiro cartão, no tom do estado do prazo, e "+N" se houver mais.
export function MonthGrid({ weekdayHeaders, weeks, onSelectDay }: MonthGridProps) {
  return (
    <View className="gap-1">
      {/* As iniciais são só visuais: cada dia já é lido com o nome inteiro. */}
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        className="flex-row"
      >
        {weekdayHeaders.map((header) => (
          <Text key={header.key} className="flex-1 text-center text-caption text-text-secondary">
            {header.initial}
          </Text>
        ))}
      </View>
      {weeks.map((week) => (
        <View key={week[0]?.key} className="flex-row">
          {week.map((cell) => (
            <DayCell key={cell.key} cell={cell} onSelectDay={onSelectDay} />
          ))}
        </View>
      ))}
    </View>
  );
}
