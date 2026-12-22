import { ChevronRight, type LucideIcon } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import { labelInkColor, labelToneClass } from '@/components/Chip';
import type { LabelColor } from '@/features/card/model/card.types';
import { colors } from '@/theme';

import { Toggle } from './Toggle';

const ICON_SIZE = 20;
const CHEVRON_SIZE = 16;

interface SettingsRowProps {
  icon: LucideIcon;
  // Acento do quadradinho do ícone.
  tone: LabelColor;
  title: string;
  description?: string;
  // Ação perigosa (apagar): ícone e título na cor de alerta.
  isDanger?: boolean;
  // Com value e onValueChange, a linha tem um interruptor; sem eles, abre outra tela (seta).
  value?: boolean;
  onValueChange?: (value: boolean) => void;
  onPress?: () => void;
}

// Linha de Ajustes (Figma "Pinny · 07 · Ajustes"): ícone num quadrado colorido, título, descrição
// opcional e, à direita, a seta (abre outra tela) ou o interruptor.
export function SettingsRow({
  icon: Icon,
  tone,
  title,
  description,
  isDanger = false,
  value,
  onValueChange,
  onPress,
}: SettingsRowProps) {
  const hasToggle = value !== undefined && onValueChange !== undefined;
  const label = description ? `${title}, ${description}` : title;

  const content = (
    <>
      <View
        className={`h-10 w-10 items-center justify-center rounded-[13px] ${labelToneClass[tone]}`}
      >
        <Icon size={ICON_SIZE} color={isDanger ? colors.alert : labelInkColor[tone]} />
      </View>
      <View className="flex-1">
        <Text className={`text-card-title ${isDanger ? 'text-alert' : 'text-text-primary'}`}>
          {title}
        </Text>
        {description ? (
          <Text className="text-caption text-text-secondary">{description}</Text>
        ) : null}
      </View>
      {hasToggle ? (
        <Toggle value={value} onValueChange={onValueChange} accessibilityLabel={label} />
      ) : (
        <ChevronRight size={CHEVRON_SIZE} color={colors.textSecondary} />
      )}
    </>
  );

  const rowClass =
    'min-h-[64px] flex-row items-center gap-3 rounded-[18px] bg-surface p-3 shadow-card';

  // Com interruptor, só ele é tocável (o leitor de tela lê o título e a descrição com ele).
  if (hasToggle) return <View className={rowClass}>{content}</View>;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className={`${rowClass} active:opacity-60`}
    >
      {content}
    </Pressable>
  );
}
