import type { LucideIcon } from 'lucide-react-native';
import { Text, View } from 'react-native';

import { labelInkColor, labelToneClass } from '@/components/Chip';
import type { LabelColor } from '@/features/card/model/card.types';

import type { LegalSection } from '../../viewmodel/useLegalDocumentViewModel';

const ICON_SIZE = 28;

interface DocumentPanelProps {
  icon: LucideIcon;
  tone: LabelColor;
  heading: string;
  sections: readonly LegalSection[];
}

// Bloco de texto de uma página legal (Figma "Privacidade", "Termos" e "Licenças"): fundo no acento,
// alinhado à esquerda, com ícone, título e os trechos do documento.
export function DocumentPanel({ icon: Icon, tone, heading, sections }: DocumentPanelProps) {
  return (
    <View className={`gap-[9px] rounded-[20px] p-4 ${labelToneClass[tone]}`}>
      <Icon size={ICON_SIZE} color={labelInkColor[tone]} />
      <Text accessibilityRole="header" className="text-title text-text-primary">
        {heading}
      </Text>
      {sections.map((section) => (
        <View key={section.title ?? section.body} className="gap-1">
          {section.title ? (
            <Text accessibilityRole="header" className="text-card-title text-text-primary">
              {section.title}
            </Text>
          ) : null}
          <Text className="text-body text-text-primary">{section.body}</Text>
        </View>
      ))}
    </View>
  );
}
