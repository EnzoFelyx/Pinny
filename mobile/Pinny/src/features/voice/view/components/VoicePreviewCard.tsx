import { CalendarClock, Sparkles } from 'lucide-react-native';
import { Text, View } from 'react-native';

import { PriorityChip } from '@/components/PriorityChip';
import { ptBR } from '@/i18n/pt-BR';
import { colors } from '@/theme';

import type { VoicePreview } from '../../viewmodel/voicePreview';

const text = ptBR.voice;
const SMALL_ICON = 16;
const DUE_ICON = 19;

interface VoicePreviewCardProps {
  preview: VoicePreview;
}

// "Seu cartão ficou assim" (Figma "Prévia preenchida pela IA"): o título, a prioridade, o prazo
// e a coluna com o lembrete, no fundo lavanda. Lido inteiro pelo VoiceOver e anunciado ao
// aparecer.
export function VoicePreviewCard({ preview }: VoicePreviewCardProps) {
  return (
    <View
      accessible
      accessibilityLiveRegion="polite"
      className="gap-3 rounded-[24px] bg-lavender p-[18px]"
    >
      <View className="flex-row items-center gap-1.5">
        <Sparkles size={SMALL_ICON} color={colors.onSecondary} />
        <Text className="text-tag text-on-secondary">{text.previewTitle}</Text>
      </View>
      <Text className="text-title text-text-primary">{preview.title}</Text>
      {preview.description ? (
        <Text className="text-body text-text-primary">{preview.description}</Text>
      ) : null}
      {preview.priority ? (
        <View className="flex-row">
          <PriorityChip priority={preview.priority} />
        </View>
      ) : null}
      {preview.dueText ? (
        <View className="flex-row items-center gap-2">
          <CalendarClock size={DUE_ICON} color={colors.primary} />
          <Text className="text-card-title text-text-primary">{preview.dueText}</Text>
        </View>
      ) : null}
      {preview.details ? (
        <Text className="text-caption text-text-secondary">{preview.details}</Text>
      ) : null}
    </View>
  );
}
