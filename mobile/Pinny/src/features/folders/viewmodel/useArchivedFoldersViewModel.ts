import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { subscribeToDataChanges } from '@/db/changes';
import { ptBR } from '@/i18n/pt-BR';
import { openRoute } from '@/navigation/openRoute';

import { type FolderWithBoards, loadArchivedFoldersWithBoards } from '../model/homeData';
import { useDeleteFolder } from './useDeleteFolder';
import { useFolderArchive } from './useFolderArchive';
import { toFolderItem } from './useFolderItems';

const text = ptBR.folders;

// Tela "Pastas arquivadas" (botão ao lado da contagem de pastas na Início): as pastas
// arquivadas, da mais recente para a mais antiga, com todos os quadros. Cada pasta tem o "⋮" com
// Desarquivar e Apagar; tocar num quadro abre o quadro só para ver. Sem skeleton (banco local,
// lista curta). Recarrega quando o banco muda.
export function useArchivedFoldersViewModel() {
  const [items, setItems] = useState<FolderWithBoards[] | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;
    const reload = () => {
      loadArchivedFoldersWithBoards()
        .then((result) => {
          if (!isActive) return;
          setItems(result);
          setErrorText(null);
        })
        .catch((error: unknown) => {
          console.warn('Falha ao carregar as pastas arquivadas.', error);
          if (isActive) setErrorText(ptBR.common.loadError);
        });
    };
    reload();
    const unsubscribe = subscribeToDataChanges(reload);
    return () => {
      isActive = false;
      unsubscribe();
    };
  }, []);

  const { unarchive } = useFolderArchive();
  const deleteFolder = useDeleteFolder();
  const folders = useMemo(() => (items ?? []).map((item) => toFolderItem(item)), [items]);
  const folderActions = useMemo(
    () => ({
      unarchive: (folderId: string) => {
        void unarchive(folderId);
      },
      delete: deleteFolder.request,
    }),
    [unarchive, deleteFolder.request],
  );
  const isLoaded = items !== null;

  return {
    isLoading: !isLoaded && errorText === null,
    errorText,
    title: text.archivedScreen.title,
    subtitle: text.folderCount(folders.length),
    folders,
    emptyText: isLoaded && folders.length === 0 ? text.archivedScreen.empty : null,
    folderActions,
    openBoard: useCallback((boardId: string) => {
      openRoute({ pathname: '/board/[boardId]/preview', params: { boardId } });
    }, []),
    deleteFolderRequest: deleteFolder.confirmRequest,
    confirmDeleteFolder: deleteFolder.confirm,
    cancelDeleteFolder: deleteFolder.cancel,
    goBack: router.back,
  };
}
