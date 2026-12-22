import { useCallback, useMemo } from 'react';

import { PINNED_FOLDERS_LIMIT } from '@/constants/limits';
import { useAskNameOnFocus } from '@/features/settings/viewmodel/useAskNameOnFocus';
import { useUserName } from '@/features/settings/viewmodel/useUserName';
import { ptBR } from '@/i18n/pt-BR';
import { openRoute } from '@/navigation/openRoute';
import { formatWeekdayAndDate } from '@/utils/date';

import { useArchivedFolderCount } from './useArchivedFolderCount';
import { toFolderItem, useFolderItems } from './useFolderItems';
import { useDeleteFolder } from './useDeleteFolder';
import { useFolderArchive } from './useFolderArchive';
import { useTogglePin } from './useTogglePin';

const text = ptBR.folders;

export function useHomeViewModel() {
  const { name } = useUserName();
  useAskNameOnFocus();

  // "+" depois dos quadros da pasta, "Criar o primeiro quadro" e "Novo quadro" do "⋮": folha
  // "Novo quadro".
  const createBoard = useCallback((folderId: string) => {
    openRoute({ pathname: '/folder/[folderId]/new-board', params: { folderId } });
  }, []);
  const togglePin = useTogglePin();
  const deleteFolder = useDeleteFolder();
  const { archive } = useFolderArchive();
  const archivedCount = useArchivedFolderCount();
  const folderActions = useMemo(
    () => ({
      customize: (folderId: string) => {
        openRoute({ pathname: '/folder/[folderId]/rename', params: { folderId } });
      },
      createBoard,
      pin: togglePin,
      archive: (folderId: string) => {
        void archive(folderId);
      },
      delete: deleteFolder.request,
    }),
    [createBoard, togglePin, archive, deleteFolder.request],
  );
  const { items, isLoading, loadErrorText, openBoard } = useFolderItems();
  const folders = useMemo(() => {
    const canPinMore =
      items.filter((item) => item.folder.pinnedAt !== null).length < PINNED_FOLDERS_LIMIT;
    return items.map((item) => toFolderItem(item, { canPinMore }));
  }, [items]);

  return {
    dateText: formatWeekdayAndDate(new Date()),
    greeting: text.greeting(name),
    // Em branco até carregar, para não aparecer "0 pastas" por um instante.
    folderCountText: isLoading ? '' : text.folderCount(items.length),
    // Botão das pastas arquivadas (ícone + "N arquivadas"), no lugar da contagem de pastas: só
    // aparece com alguma arquivada.
    archivedFolders:
      archivedCount > 0
        ? {
            text: text.archivedCount(archivedCount),
            accessibilityLabel: text.archivedFoldersA11y(archivedCount),
          }
        : null,
    openArchivedFolders: useCallback(() => openRoute('/folders/archived'), []),
    folders,
    isLoading,
    errorText: loadErrorText,
    // Só depois de carregar, para o estado vazio não piscar.
    emptyText: !isLoading && !loadErrorText && items.length === 0 ? text.empty : null,
    openBoard,
    // As folhas são rotas com apresentação nativa ("formSheet", ver app/_layout.tsx).
    createFolder: useCallback(() => openRoute('/folder/new'), []),
    // "⋮" da pasta. Personalizar abre, por enquanto, a folha de renomear (cor e ícone chegam na
    // etapa 8); Fixar no topo / Desafixar, Arquivar (com desfazer) e Apagar (alerta e desfazer).
    folderActions,
    deleteFolderRequest: deleteFolder.confirmRequest,
    confirmDeleteFolder: deleteFolder.confirm,
    cancelDeleteFolder: deleteFolder.cancel,
    // "+N quadros": abre a tela da pasta, com todos os quadros.
    openFolder: useCallback((folderId: string) => {
      openRoute({ pathname: '/folder/[folderId]', params: { folderId } });
    }, []),
    createBoard,
  };
}
