import { ChevronRight } from 'lucide-react-native';
import { memo, type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

import { labelInkColor, labelToneClass } from '@/components/Chip';
import { colors } from '@/theme';

import type { TemplateItem } from '../../viewmodel/templateItems';
import { templateIcons } from '../templateAppearance';

const ICON_SIZE = 20;
const CHEVRON_SIZE = 18;

interface TemplateRowProps {
  template: TemplateItem;
  onOpen: (templateId: string) => void;
  // "…" do modelo salvo (sem ele, a seta de abrir).
  menu?: ReactNode;
}

// Linha de um modelo na aba Modelos (Figma "Modelos · Prontos"): ícone no fundo do acento, nome,
// descrição e a seta (ou o "…" nos modelos salvos).
export const TemplateRow = memo(function TemplateRow({ template, onOpen, menu }: TemplateRowProps) {
  const Icon = templateIcons[template.icon];
  return (
    <View className="flex-row items-center rounded-[20px] bg-surface shadow-card">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={template.accessibilityLabel}
        onPress={() => onOpen(template.id)}
        className="flex-1 flex-row items-center gap-3 p-3 active:opacity-70"
      >
        <View
          className={`h-11 w-11 items-center justify-center rounded-[14px] ${labelToneClass[template.color]}`}
        >
          <Icon size={ICON_SIZE} color={labelInkColor[template.color]} />
        </View>
        <View className="flex-1 gap-0.5">
          <Text numberOfLines={1} className="text-card-title text-text-primary">
            {template.title}
          </Text>
          <Text numberOfLines={1} className="text-caption text-text-secondary">
            {template.description}
          </Text>
        </View>
        {menu ? null : <ChevronRight size={CHEVRON_SIZE} color={colors.textSecondary} />}
      </Pressable>
      {menu ? <View className="pr-1">{menu}</View> : null}
    </View>
  );
});
