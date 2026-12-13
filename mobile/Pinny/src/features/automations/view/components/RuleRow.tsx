import type { LucideIcon } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import { labelInkColor, labelToneClass } from '@/components/Chip';
import { Toggle } from '@/components/Toggle';
import type { LabelColor } from '@/features/card/model/card.types';

const ICON_SIZE = 20;

interface RuleRowProps {
  icon: LucideIcon;
  // Acento do quadradinho do ícone; o ícone usa a cor escura do mesmo acento.
  tone: LabelColor;
  title: string;
  hint: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  // Toque no texto faz outra coisa (ex.: escolher os dias do "Arquivar concluídos").
  onPress?: () => void;
  // O que o toque no texto faz, para o leitor de tela.
  pressHint?: string;
}

// Linha de uma regra (Figma "Pinny · 06 · Automações"): o ícone num quadradinho no acento, o nome,
// a linha de baixo e o interruptor, num cartão claro.
export function RuleRow({
  icon: Icon,
  tone,
  title,
  hint,
  value,
  onValueChange,
  onPress,
  pressHint,
}: RuleRowProps) {
  const body = (
    <View className="flex-1 flex-row items-center gap-3">
      <View
        className={`h-10 w-10 items-center justify-center rounded-[12px] ${labelToneClass[tone]}`}
      >
        <Icon size={ICON_SIZE} color={labelInkColor[tone]} />
      </View>
      <View className="flex-1">
        <Text className="text-label text-text-primary">{title}</Text>
        <Text className="text-caption text-text-secondary">{hint}</Text>
      </View>
    </View>
  );

  return (
    <View className="min-h-[72px] flex-row items-center gap-3 rounded-[20px] bg-surface px-3 py-3 shadow-card">
      {onPress ? (
        <Pressable
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel={`${title}, ${hint}`}
          accessibilityHint={pressHint}
          className="flex-1 active:opacity-70"
        >
          {body}
        </Pressable>
      ) : (
        body
      )}
      <Toggle
        value={value}
        onValueChange={onValueChange}
        accessibilityLabel={`${title}, ${hint}`}
      />
    </View>
  );
}
