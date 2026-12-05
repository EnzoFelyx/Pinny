import { Host, Picker, Text } from '@expo/ui/swift-ui';
import {
  accessibilityLabel as accessibilityLabelModifier,
  pickerStyle,
  tag,
} from '@expo/ui/swift-ui/modifiers';

interface SegmentOption<Value extends string> {
  value: Value;
  label: string;
}

interface SegmentedControlProps<Value extends string> {
  options: readonly SegmentOption<Value>[];
  value: Value;
  onChange: (value: Value) => void;
  // O que as opções escolhem (ex.: "Tipo de modelo"), para o leitor de tela.
  accessibilityLabel: string;
}

// Controle segmentado nativo do iOS (SwiftUI Picker no estilo "segmented"), na largura toda.
// Usado para trocar entre duas ou três visões da mesma tela (ex.: Prontos / Meus modelos).
export function SegmentedControl<Value extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
}: SegmentedControlProps<Value>) {
  return (
    <Host matchContents={{ vertical: true }}>
      <Picker
        selection={value}
        onSelectionChange={onChange}
        modifiers={[pickerStyle('segmented'), accessibilityLabelModifier(accessibilityLabel)]}
      >
        {options.map((option) => (
          <Text key={option.value} modifiers={[tag(option.value)]}>
            {option.label}
          </Text>
        ))}
      </Picker>
    </Host>
  );
}
