import { Archive } from 'lucide-react-native';
import { useCallback } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { EmptyState } from '@/components/EmptyState';
import { useDestructiveConfirm } from '@/hooks/useDestructiveConfirm';
import { ptBR } from '@/i18n/pt-BR';
import { colors, duration } from '@/theme';

import type { HomeFolderItem } from '../viewmodel/useFolderItems';
import { useHomeViewModel } from '../viewmodel/useHomeViewModel';
import { FolderCard } from './components/FolderCard';
import { FolderCardMenu } from './components/FolderCardMenu';
import { FolderCardsSkeleton } from './components/FolderCardsSkeleton';
import { HomeHeader } from './components/HomeHeader';

const text = ptBR.folders;
const ARCHIVE_ICON_SIZE = 18;
// Completa a área de toque do ícone até 44pt sem mudar a altura da linha.
const ARCHIVE_HIT_SLOP = 13;

// Tela Início: pastas e seus quadros. A busca fica na aba própria, ao lado da tab bar.
export function HomeScreen() {
  const vm = useHomeViewModel();
  useDestructiveConfirm(vm.deleteFolderRequest, {
    onConfirm: vm.confirmDeleteFolder,
    onCancel: vm.cancelDeleteFolder,
  });
  const { folderActions } = vm;
  const renderFolderMenu = useCallback(
    (folder: HomeFolderItem) => (
      <FolderCardMenu
        folderId={folder.id}
        accessibilityLabel={folder.optionsAccessibilityLabel}
        isPinned={folder.isPinned}
        pinLabel={folder.canTogglePin ? folder.pinActionLabel : null}
        actions={folderActions}
      />
    ),
    [folderActions],
  );

  return (
    <View className="flex-1 bg-background">
      {/* "automatic" deixa o iOS somar a área segura e a altura da tab bar de vidro. */}
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerClassName="gap-[18px] px-6 pb-8 pt-2"
      >
        <HomeHeader
          dateText={vm.dateText}
          greeting={vm.greeting}
          onCreateFolder={vm.createFolder}
        />

        <View className="flex-row items-center justify-between">
          <Text accessibilityRole="header" className="text-subtitle text-text-primary">
            {text.sectionTitle}
          </Text>
          {/* Com alguma pasta arquivada, o número ao lado do ícone é o de arquivadas e o toque
              abre a tela delas; sem nenhuma, fica só a contagem das pastas da Início. */}
          {vm.archivedFolders ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={vm.archivedFolders.accessibilityLabel}
              hitSlop={ARCHIVE_HIT_SLOP}
              onPress={vm.openArchivedFolders}
              className="flex-row items-center gap-1.5 active:opacity-60"
            >
              <Archive size={ARCHIVE_ICON_SIZE} color={colors.textSecondary} />
              <Text className="text-caption text-text-secondary">{vm.archivedFolders.text}</Text>
            </Pressable>
          ) : (
            <Text className="text-caption text-text-secondary">{vm.folderCountText}</Text>
          )}
        </View>

        {vm.errorText ? (
          <Text accessibilityLiveRegion="polite" className="text-body text-alert">
            {vm.errorText}
          </Text>
        ) : null}

        {vm.emptyText ? <EmptyState message={vm.emptyText} /> : null}

        {vm.isLoading ? (
          <Animated.View exiting={FadeOut.duration(duration.normal)}>
            <FolderCardsSkeleton accessibilityLabel={text.loading} />
          </Animated.View>
        ) : (
          <Animated.View entering={FadeIn.duration(duration.normal)} className="gap-6">
            {vm.folders.map((folder) => (
              <FolderCard
                key={folder.id}
                folder={folder}
                onOpenBoard={vm.openBoard}
                renderMenu={renderFolderMenu}
                onCreateBoard={vm.createBoard}
                onOpenFolder={vm.openFolder}
              />
            ))}
          </Animated.View>
        )}
      </ScrollView>
    </View>
  );
}
