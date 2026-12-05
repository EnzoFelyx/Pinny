import { Host, Menu, Picker, Rectangle, Text as SwiftText } from '@expo/ui/swift-ui';
import {
  accessibilityLabel as accessibilityLabelModifier,
  contentShape,
  foregroundStyle,
  pickerStyle,
  shapes,
  tag,
} from '@expo/ui/swift-ui/modifiers';
import { ChevronsUpDown, type LucideIcon } from 'lucide-react-native';
import { Keyboard, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme';

// Mesmo tamanho do ícone do Input, para os dois campos da folha ficarem alinhados.
const ICON_SIZE = 19;
const CHEVRON_SIZE = 16;

interface MenuPickerOption {
  value: string;
  label: string;
}

interface MenuPickerFieldProps {
  label: string;
  icon: LucideIcon;
  options: readonly MenuPickerOption[];
  value: string;
  onChange: (value: string) => void;
}

// Campo de escolha com o mesmo visual do Input: o rótulo em cima e, na caixa, o ícone, a opção
// escolhida (Nunito, alinhada à esquerda) e as setas. Tocar em qualquer ponto da caixa abre o
// menu suspenso nativo do iOS com as opções e o check na escolhida. Escolhe sem abrir outra folha
// (ex.: a pasta do quadro novo).
//
// O menu (SwiftUI) fica no fundo da caixa, do tamanho dela, e o conteúdo do app vai por cima sem
// pegar toques: assim o texto segue a tipografia do app, e não a do sistema.
export function MenuPickerField({
  label,
  icon: Icon,
  options,
  value,
  onChange,
}: MenuPickerFieldProps) {
  const selectedLabel = options.find((option) => option.value === value)?.label ?? '';

  return (
    <View className="w-full gap-2">
      <Text className="text-label text-text-primary">{label}</Text>
      {/* Com o teclado aberto (ex.: editando o nome na mesma folha), o menu nativo não abria: o
          toque na caixa fecha o teclado antes. */}
      <View
        onTouchStart={Keyboard.dismiss}
        className="min-h-[52px] overflow-hidden rounded-[18px] border border-border-strong bg-surface"
      >
        <Host style={StyleSheet.absoluteFill}>
          <Menu
            label={
              <Rectangle
                modifiers={[
                  foregroundStyle(colors.surface),
                  contentShape(shapes.rectangle()),
                  accessibilityLabelModifier(`${label}, ${selectedLabel}`),
                ]}
              />
            }
          >
            <Picker
              label={label}
              selection={value}
              onSelectionChange={onChange}
              modifiers={[pickerStyle('inline')]}
            >
              {options.map((option) => (
                <SwiftText key={option.value} modifiers={[tag(option.value)]}>
                  {option.label}
                </SwiftText>
              ))}
            </Picker>
          </Menu>
        </Host>
        <View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          className="min-h-[52px] flex-row items-center gap-[10px] px-[14px]"
        >
          <Icon size={ICON_SIZE} color={colors.textSecondary} />
          <Text numberOfLines={1} className="flex-1 text-body text-text-primary">
            {selectedLabel}
          </Text>
          <ChevronsUpDown size={CHEVRON_SIZE} color={colors.textSecondary} />
        </View>
      </View>
    </View>
  );
}
