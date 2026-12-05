import { Text, View } from 'react-native';

import { Toggle } from './Toggle';

interface ToggleRowProps {
  label: string;
  // Linha menor embaixo do rótulo (ex.: "12 cartões, sem prazos nem fotos").
  hint?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
}

// Linha com o rótulo à esquerda e o interruptor à direita (modal "Filtrar", folha "Salvar como
// modelo"). O VoiceOver lê o rótulo e a linha de baixo junto com o interruptor.
export function ToggleRow({ label, hint, value, onValueChange }: ToggleRowProps) {
  return (
    <View className="min-h-10 flex-row items-center justify-between gap-3">
      <View className="flex-1">
        <Text className="text-label text-text-primary">{label}</Text>
        {hint ? <Text className="text-caption text-text-secondary">{hint}</Text> : null}
      </View>
      <Toggle
        value={value}
        onValueChange={onValueChange}
        accessibilityLabel={hint ? `${label}, ${hint}` : label}
      />
    </View>
  );
}
