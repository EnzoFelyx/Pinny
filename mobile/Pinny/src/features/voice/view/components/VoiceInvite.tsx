import { Mic } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import { ptBR } from '@/i18n/pt-BR';
import { colors } from '@/theme';

const text = ptBR.voice;
const ICON_SIZE = 29;

interface VoiceInviteProps {
  onPress: () => void;
}

// Microfone em destaque da folha "Novo cartão" (Figma "Criar por voz"): o quadrado roxo com o
// microfone, "Pode falar, eu anoto" e a frase, no fundo lavanda. Abre a tela de voz.
export function VoiceInvite({ onPress }: VoiceInviteProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={text.inviteA11y}
      accessibilityHint={text.inviteMessage}
      onPress={onPress}
      className="flex-row items-center gap-4 rounded-[24px] bg-lavender p-[18px] active:opacity-80"
    >
      <View className="size-16 items-center justify-center rounded-[20px] bg-primary">
        <Mic size={ICON_SIZE} color={colors.textOnPrimary} />
      </View>
      <View className="flex-1 gap-1">
        <Text className="text-subtitle text-text-primary">{text.inviteTitle}</Text>
        <Text className="text-caption text-text-secondary">{text.inviteMessage}</Text>
      </View>
    </Pressable>
  );
}
