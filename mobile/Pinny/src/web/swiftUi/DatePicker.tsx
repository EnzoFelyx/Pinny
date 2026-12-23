import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { type ChangeEvent, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { dayKey, monthWeeks } from '@/features/calendar/model/agendaCalendar';
import { ptBR } from '@/i18n/pt-BR';
import { colors } from '@/theme';
import {
  formatMonthAndYear,
  formatWeekdayAndDate,
  isSameDay,
  isSameMonth,
  startOfMonth,
} from '@/utils/date';

import { findModifier, type WebModifier } from './modifiers';

const CHEVRON_SIZE = 20;
// O campo do navegador, com o visual dos campos do app.
const FIELD_CLASS =
  'min-h-11 rounded-[14px] border border-solid border-border-strong bg-surface px-3 text-body text-text-primary';

type DateComponent = 'date' | 'hourAndMinute';

interface DatePickerProps {
  title?: string;
  selection: Date;
  displayedComponents: readonly DateComponent[];
  onDateChange: (date: Date) => void;
  modifiers?: readonly WebModifier[];
}

const pad = (value: number) => String(value).padStart(2, '0');

function MonthCalendar({ selection, onDateChange }: DatePickerProps) {
  const [month, setMonth] = useState(() => startOfMonth(selection));
  const today = new Date();
  // Troca só o dia: o horário escolhido continua.
  const pick = (day: Date) => {
    const next = new Date(day);
    next.setHours(selection.getHours(), selection.getMinutes(), 0, 0);
    onDateChange(next);
    setMonth(startOfMonth(day));
  };

  return (
    <View className="gap-1">
      <View className="flex-row items-center justify-between pb-1">
        <Text className="px-2 text-subtitle text-text-primary">{formatMonthAndYear(month)}</Text>
        <View className="flex-row">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={ptBR.calendar.previous.month}
            onPress={() => setMonth(startOfMonth(month, -1))}
            className="size-11 items-center justify-center active:opacity-40"
          >
            <ChevronLeft size={CHEVRON_SIZE} color={colors.primary} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={ptBR.calendar.next.month}
            onPress={() => setMonth(startOfMonth(month, 1))}
            className="size-11 items-center justify-center active:opacity-40"
          >
            <ChevronRight size={CHEVRON_SIZE} color={colors.primary} />
          </Pressable>
        </View>
      </View>
      {monthWeeks(month).map((week) => (
        <View key={dayKey(week[0] ?? month)} className="flex-row">
          {week.map((day) => {
            const isSelected = isSameDay(day, selection);
            const textClass = isSelected
              ? 'text-label text-on-secondary'
              : isSameDay(day, today)
                ? 'text-label text-primary'
                : isSameMonth(day, month)
                  ? 'text-body text-text-primary'
                  : 'text-body text-text-secondary opacity-60';
            return (
              <Pressable
                key={dayKey(day)}
                accessibilityRole="button"
                accessibilityLabel={formatWeekdayAndDate(day)}
                aria-selected={isSelected}
                onPress={() => pick(day)}
                className="h-11 flex-1 items-center justify-center active:opacity-60"
              >
                <View
                  className={`size-10 items-center justify-center rounded-full ${
                    isSelected ? 'bg-lavender' : 'hover:bg-secondary'
                  }`}
                >
                  <Text className={textClass}>{day.getDate()}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

// O DatePicker do SwiftUI na web: o estilo "graphical" vira um calendário do mês; o "compact", os
// campos de data e de horário do navegador (no celular, abrem o seletor do sistema).
export function DatePicker(props: DatePickerProps) {
  const { selection, displayedComponents, onDateChange, modifiers } = props;
  if (findModifier(modifiers, 'datePickerStyle')?.style === 'graphical') {
    return <MonthCalendar {...props} />;
  }

  const name = findModifier(modifiers, 'accessibilityLabel')?.label;
  const changeDay = (event: ChangeEvent<HTMLInputElement>) => {
    const [year, month, day] = event.target.value.split('-').map(Number);
    if (!year || !month || !day) return;
    const next = new Date(selection);
    next.setFullYear(year, month - 1, day);
    onDateChange(next);
  };
  const changeTime = (event: ChangeEvent<HTMLInputElement>) => {
    const [hours, minutes] = event.target.value.split(':').map(Number);
    if (hours === undefined || minutes === undefined || Number.isNaN(minutes)) return;
    const next = new Date(selection);
    next.setHours(hours, minutes, 0, 0);
    onDateChange(next);
  };

  return (
    <View className="flex-row gap-2">
      {displayedComponents.includes('date') ? (
        <input
          type="date"
          aria-label={name}
          value={dayKey(selection)}
          onChange={changeDay}
          className={FIELD_CLASS}
        />
      ) : null}
      {displayedComponents.includes('hourAndMinute') ? (
        <input
          type="time"
          aria-label={name}
          value={`${pad(selection.getHours())}:${pad(selection.getMinutes())}`}
          onChange={changeTime}
          className={FIELD_CLASS}
        />
      ) : null}
    </View>
  );
}
