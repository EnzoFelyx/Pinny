import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { subscribeToDataChanges } from '@/db/changes';
import { folderRepository } from '@/features/folders/model/folderRepository';
import { useFolderArchive } from '@/features/folders/viewmodel/useFolderArchive';
import { ptBR } from '@/i18n/pt-BR';

import { type BoardData, emptyColumnIdsOf, loadBoard } from '../model/boardData';
import { assignEmptyVariants } from '../model/emptyVariants';
import { toColumnItems } from './boardItems';

const text = ptBR.folders.readOnlyBoard;

// Quadro de uma pasta arquivada (tela "Pastas arquivadas"): só para ver, sem arrastar, criar nem
// editar. "Desarquivar pasta" devolve a pasta à Início e troca esta tela pelo quadro de verdade.
// Se o quadro sumir, a tela volta; se a pasta deixar de estar arquivada (ex.: desarquivada em
// outro lugar), vira o quadro de verdade. Sem skeleton (banco local).
export function useReadOnlyBoardViewModel(boardId: string) {
  const [data, setData] = useState<BoardData | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;
    const reload = async () => {
      try {
        const board = await loadBoard(boardId);
        if (!isActive) return;
        if (!board) {
          router.back();
          return;
        }
        const folder = await folderRepository.getById(board.board.folderId);
        if (!isActive) return;
        if (folder?.archivedAt == null) {
          router.replace({ pathname: '/board/[boardId]', params: { boardId } });
          return;
        }
        setData(board);
        setErrorText(null);
      } catch (error: unknown) {
        console.warn('Falha ao carregar o quadro arquivado.', error);
        if (isActive) setErrorText(ptBR.common.loadError);
      }
    };
    void reload();
    const unsubscribe = subscribeToDataChanges(() => void reload());
    return () => {
      isActive = false;
      unsubscribe();
    };
  }, [boardId]);

  // Cartões já formatados como no quadro (prazo, etiquetas, checklist, capa), sem animações.
  const columns = useMemo(
    () => toColumnItems(data, assignEmptyVariants(emptyColumnIdsOf(data), {}), [], new Date()),
    [data],
  );

  const { unarchive } = useFolderArchive();
  const folderId = data?.board.folderId ?? null;

  return {
    isLoading: data === null && errorText === null,
    errorText,
    title: data?.board.title ?? '',
    subtitle: data ? text.subtitle(data.folderTitle) : '',
    notice: text.notice,
    unarchiveLabel: text.unarchive,
    columns,
    // Ao gravar, a recarga vê a pasta ativa e troca esta tela pelo quadro de verdade.
    unarchiveFolder: useCallback(() => {
      if (folderId) void unarchive(folderId);
    }, [folderId, unarchive]),
    goBack: router.back,
  };
}
