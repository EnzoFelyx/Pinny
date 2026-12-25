import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlassSearchField } from '@/components/GlassSearchField';
import { ptBR } from '@/i18n/pt-BR';

import type { SearchBarProps } from './SearchBar';

const text = ptBR.search;

// Na web não há barra de busca nativa: o título e o campo ficam no topo da tela.
export function SearchBar({ value, onChange }: SearchBarProps) {
  const { top } = useSafeAreaInsets();

  return (
    <View className="gap-3 px-6 pb-3 pt-4" style={{ marginTop: top }}>
      <Text accessibilityRole="header" className="text-hero text-text-primary">
        {text.title}
      </Text>
      <View className="h-11 flex-row">
        <GlassSearchField
          value={value}
          onChangeText={onChange}
          placeholder={text.placeholder}
          accessibilityLabel={text.placeholder}
        />
      </View>
    </View>
  );
}
