import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { AgendaEventItem } from '../../viewmodel/phoneEventItems';

interface PhoneEventRowProps {
  event: AgendaEventItem;
  hint: string;
  onOpen: (event: AgendaEventItem) => void;
}

// Evento do iPhone na lista do dia: mais simples que o cartão (sem o fundo pastel), com a barrinha
// na cor do calendário, o horário (ou "Dia todo"), o título e o nome do calendário. A cor não é a
// única pista: o nome do calendário vem escrito (CLAUDE.md, regra 14). Tocar abre o evento na
// tela do sistema.
export const PhoneEventRow = memo(function PhoneEventRow({
  event,
  hint,
  onOpen,
}: PhoneEventRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={event.accessibilityLabel}
      accessibilityHint={hint}
      onPress={() => onOpen(event)}
      className="flex-row items-center gap-3 rounded-[18px] border border-border bg-surface px-4 py-3 active:opacity-70"
    >
      {/* A cor vem do calendário do iPhone (dado do usuário): style, não className. */}
      <View style={[styles.bar, { backgroundColor: event.color }]} />
      <Text className="min-w-[44px] text-card-title text-text-primary">{event.timeText}</Text>
      <View className="flex-1 gap-0.5">
        <Text numberOfLines={2} className="text-card-title text-text-primary">
          {event.title}
        </Text>
        <Text numberOfLines={1} className="text-caption text-text-secondary">
          {event.calendarTitle}
        </Text>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  bar: { width: 4, alignSelf: 'stretch', borderRadius: 2 },
});
