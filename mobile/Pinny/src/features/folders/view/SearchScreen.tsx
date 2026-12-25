import { Platform, ScrollView, Text, View } from 'react-native';

import { ptBR } from '@/i18n/pt-BR';

import { useSearchViewModel } from '../viewmodel/useSearchViewModel';
import { FolderCard } from './components/FolderCard';
import { FolderCardsSkeleton } from './components/FolderCardsSkeleton';
import { SearchBar } from './components/SearchBar';

const text = ptBR.search;
// Na web, o campo fica fixo em cima da lista e já respeita a área segura (SearchBar.web.tsx).
const INSET_BEHAVIOR = Platform.OS === 'web' ? 'never' : 'automatic';

// Aba de busca. O campo é a barra de busca nativa: no iOS 26+, tocar na aba já foca o campo.
export function SearchScreen() {
  const vm = useSearchViewModel();

  return (
    <View className="flex-1 bg-background">
      <SearchBar value={vm.query} onChange={vm.changeQuery} />
      {/* "automatic" deixa o iOS somar o cabeçalho, a área segura e a tab bar de vidro. */}
      <ScrollView
        contentInsetAdjustmentBehavior={INSET_BEHAVIOR}
        keyboardDismissMode="on-drag"
        contentContainerClassName="gap-3 px-6 pb-8 pt-2"
      >
        {vm.errorText ? (
          <Text accessibilityLiveRegion="polite" className="text-body text-alert">
            {vm.errorText}
          </Text>
        ) : null}
        {vm.noResultsText ? (
          <Text
            accessibilityLiveRegion="polite"
            className="text-center text-body text-text-secondary"
          >
            {vm.noResultsText}
          </Text>
        ) : null}

        {vm.isLoading ? <FolderCardsSkeleton accessibilityLabel={text.loading} /> : null}

        {vm.folders.map((folder) => (
          <FolderCard key={folder.id} folder={folder} onOpenBoard={vm.openBoard} />
        ))}
      </ScrollView>
      {/* Sem busca, a dica fica no meio da metade de cima da tela (a 1/4 do topo), por cima da
          lista vazia e sem pegar toques. */}
      {vm.hintText ? (
        <View
          pointerEvents="none"
          className="absolute inset-x-0 top-0 h-1/2 items-center justify-center px-10"
        >
          <Text className="text-center text-body text-text-secondary">{vm.hintText}</Text>
        </View>
      ) : null}
    </View>
  );
}
