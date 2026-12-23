import { Stack } from 'expo-router';

import { ptBR } from '@/i18n/pt-BR';
import { colors } from '@/theme';

export interface SearchBarProps {
  value: string;
  onChange: (query: string) => void;
}

// Barra de busca nativa, no cabeçalho da aba: no iOS 26+, tocar na aba já foca o campo.
export function SearchBar({ onChange }: SearchBarProps) {
  return (
    <Stack.SearchBar
      placeholder={ptBR.search.placeholder}
      onChangeText={(event) => onChange(event.nativeEvent.text)}
      tintColor={colors.primary}
    />
  );
}
