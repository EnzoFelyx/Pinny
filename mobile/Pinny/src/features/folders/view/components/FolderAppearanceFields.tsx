import { Pressable, Text, View } from 'react-native';

import { ColorSwatchPicker } from '@/components/ColorSwatchPicker';
import { ptBR } from '@/i18n/pt-BR';
import { colors } from '@/theme';

import type { FolderAppearanceDraft } from '../../viewmodel/useFolderAppearanceDraft';
import { folderBackgroundClass, folderIcons, folderInkColors } from '../folderAppearance';

const text = ptBR.folders;
const ICON_SIZE = 20;
// O círculo tem 40; o hitSlop completa a área de toque de 44.
const TOUCH_SLOP = 2;

interface FolderAppearanceFieldsProps {
  draft: FolderAppearanceDraft;
}

// Cor e ícone da pasta (folhas "Nova pasta" e "Personalizar pasta"). Os ícones já aparecem na cor
// escolhida; o escolhido tem a borda roxa e o fundo do acento, não só a cor (CLAUDE.md, regra 14).
export function FolderAppearanceFields({ draft }: FolderAppearanceFieldsProps) {
  return (
    <>
      <View className="gap-2">
        <Text className="text-label text-text-primary">{text.colorLabel}</Text>
        <ColorSwatchPicker
          options={draft.colorOptions}
          value={draft.color}
          onChange={draft.chooseColor}
          colorLabels={ptBR.card.labels.colorA11y}
          accessibilityLabel={text.colorLabel}
        />
      </View>
      <View className="gap-2">
        <Text className="text-label text-text-primary">{text.iconLabel}</Text>
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel={text.iconLabel}
          className="flex-row flex-wrap gap-2"
        >
          {draft.iconOptions.map((icon) => {
            const Icon = folderIcons[icon];
            const isSelected = icon === draft.icon;
            return (
              <Pressable
                key={icon}
                accessibilityRole="radio"
                accessibilityLabel={text.iconA11y[icon]}
                accessibilityState={{ checked: isSelected }}
                hitSlop={TOUCH_SLOP}
                onPress={() => draft.chooseIcon(icon)}
                className={`h-10 w-10 items-center justify-center rounded-full border-2 active:opacity-60 ${
                  isSelected
                    ? `border-primary ${folderBackgroundClass[draft.color]}`
                    : 'border-transparent bg-column-background'
                }`}
              >
                <Icon
                  size={ICON_SIZE}
                  color={isSelected ? folderInkColors[draft.color] : colors.textSecondary}
                />
              </Pressable>
            );
          })}
        </View>
      </View>
    </>
  );
}
