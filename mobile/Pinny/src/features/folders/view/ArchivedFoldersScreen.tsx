import { useCallback } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/EmptyState';
import { ScreenHeader } from '@/components/ScreenHeader';
import { useDestructiveConfirm } from '@/hooks/useDestructiveConfirm';
import { ptBR } from '@/i18n/pt-BR';
import { colors } from '@/theme';

import type { HomeFolderItem } from '../viewmodel/useFolderItems';
import { useArchivedFoldersViewModel } from '../viewmodel/useArchivedFoldersViewModel';
import { ArchivedFolderMenu } from './components/ArchivedFolderMenu';
import { FolderCard } from './components/FolderCard';

const text = ptBR.folders.archivedScreen;
// O título é fixo (não renomeia).
const titleLabels = { action: text.title, hint: '', input: text.title };

// Tela "Pastas arquivadas": o mesmo card da Início, com todos os quadros da pasta e o "⋮" com
// Desarquivar e Apagar. Tocar num quadro abre o quadro só para ver.
export function ArchivedFoldersScreen() {
  const vm = useArchivedFoldersViewModel();
  useDestructiveConfirm(vm.deleteFolderRequest, {
    onConfirm: vm.confirmDeleteFolder,
    onCancel: vm.cancelDeleteFolder,
  });
  const { folderActions } = vm;
  const renderFolderMenu = useCallback(
    (folder: HomeFolderItem) => (
      <ArchivedFolderMenu
        folderId={folder.id}
        accessibilityLabel={folder.optionsAccessibilityLabel}
        actions={folderActions}
      />
    ),
    [folderActions],
  );

  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <ScreenHeader
        title={vm.title}
        subtitle={vm.subtitle}
        isLoading={vm.isLoading}
        errorText={vm.errorText}
        onBack={vm.goBack}
        renameLabels={titleLabels}
        renderMenu={() => null}
      />
      <ScrollView contentContainerClassName="gap-6 px-6 pb-12">
        {vm.emptyText ? (
          <View className="pt-8">
            <EmptyState message={vm.emptyText} />
          </View>
        ) : null}
        {vm.folders.map((folder) => (
          <FolderCard
            key={folder.id}
            folder={folder}
            onOpenBoard={vm.openBoard}
            renderMenu={renderFolderMenu}
          />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

// SafeAreaView não aceita className (REGRAS.md, regra 5).
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
});
