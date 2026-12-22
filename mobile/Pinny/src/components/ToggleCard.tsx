import { Text, View } from 'react-native';

import { ToggleRow } from './ToggleRow';

interface ToggleCardProps {
  label: string;
  hint?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  // Aviso embaixo da linha quando a mudança falha.
  errorText?: string | null;
}

// Interruptor num cartão claro (pé da Agenda e Ajustes), com a mensagem de erro embaixo.
export function ToggleCard({ label, hint, value, onValueChange, errorText }: ToggleCardProps) {
  return (
    <View className="gap-2 rounded-[24px] bg-surface px-4 py-3 shadow-card">
      <ToggleRow label={label} hint={hint} value={value} onValueChange={onValueChange} />
      {errorText ? (
        <Text accessibilityLiveRegion="polite" className="text-body text-alert">
          {errorText}
        </Text>
      ) : null}
    </View>
  );
}
