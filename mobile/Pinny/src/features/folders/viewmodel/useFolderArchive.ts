import { useCallback } from 'react';

import { snackbarStore } from '@/features/feedback/model/snackbarStore';
import { historyStore } from '@/features/history/model/historyStore';
import { useUndoNotice } from '@/features/history/viewmodel/useUndoNotice';
import { ptBR } from '@/i18n/pt-BR';

import { archiveFolder, type FolderPlace, unarchiveFolder } from '../model/folderArchive';
import { folderRepository } from '../model/folderRepository';

const text = ptBR.folders;
const actions = ptBR.history.actions;

type ArchiveChange = (folderId: string) => Promise<FolderPlace | null>;

// "Arquivar" e "Desarquivar" da pasta: sem alerta (nada se perde), entram no histórico e mostram
// o aviso de desfazer. As telas recarregam sozinhas quando o banco muda.
export function useFolderArchive() {
  const notifyUndoable = useUndoNotice();

  const apply = useCallback(
    async (change: ArchiveChange, folderId: string, action: string, notice: string) => {
      try {
        const place = await change(folderId);
        if (!place) return false;
        historyStore.record(action, { kind: 'setFolderPlace', place });
        await notifyUndoable(notice);
        return true;
      } catch (error: unknown) {
        console.warn('Falha ao arquivar ou desarquivar a pasta.', error);
        snackbarStore.show(ptBR.common.saveError);
        return false;
      }
    },
    [notifyUndoable],
  );

  const archive = useCallback(
    (folderId: string) =>
      apply(
        (id) => archiveFolder(id, folderRepository),
        folderId,
        actions.archiveFolder,
        text.folderArchived,
      ),
    [apply],
  );
  const unarchive = useCallback(
    (folderId: string) =>
      apply(
        (id) => unarchiveFolder(id, folderRepository),
        folderId,
        actions.unarchiveFolder,
        text.folderUnarchived,
      ),
    [apply],
  );

  return { archive, unarchive };
}
