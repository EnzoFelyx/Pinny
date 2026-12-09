import type { LucideIcon } from 'lucide-react-native';
import { Text, View } from 'react-native';

import { labelInkColor, labelToneClass } from '@/components/Chip';
import type { LabelColor } from '@/features/card/model/card.types';

const ICON_SIZE = 28;

interface HighlightPanelProps {
  icon: LucideIcon;
  // Acento do bloco; o ícone usa a cor escura do mesmo acento.
  tone: LabelColor;
  title?: string;
  message: string;
}

// Bloco de destaque no fundo de um acento (Figma: estados vazios de Modelos e Agenda, prévia do
// modelo e explicações de permissão): o ícone num quadradinho claro, o título e a frase,
// centralizados. É lido inteiro pelo leitor de tela.
export function HighlightPanel({ icon: Icon, tone, title, message }: HighlightPanelProps) {
  return (
    <View
      accessible
      accessibilityLabel={title ? `${title}. ${message}` : message}
      className={`items-center gap-3 rounded-[24px] px-6 py-6 ${labelToneClass[tone]}`}
    >
      <View className="mb-1 h-16 w-16 items-center justify-center rounded-[18px] bg-surface">
        <Icon size={ICON_SIZE} color={labelInkColor[tone]} />
      </View>
      {title ? <Text className="text-center text-title text-text-primary">{title}</Text> : null}
      <Text className="text-center text-body text-text-primary">{message}</Text>
    </View>
  );
}
