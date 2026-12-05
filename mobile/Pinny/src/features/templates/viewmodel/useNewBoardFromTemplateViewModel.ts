import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';

import { boardRepository } from '@/features/board/model/boardRepository';
import { columnRepository } from '@/features/board/model/columnRepository';
import { labelRepository } from '@/features/board/model/labelRepository';
import { cardRepository } from '@/features/card/model/cardRepository';
import { checklistRepository } from '@/features/card/model/checklistRepository';
import type { Folder } from '@/features/folders/model/folder.schema';
import { folderRepository } from '@/features/folders/model/folderRepository';
import { ptBR } from '@/i18n/pt-BR';
import { openRoute } from '@/navigation/openRoute';

import { createBoardFromTemplate } from '../model/templateBoards';
import type { TemplateContent } from '../model/template.types';
import { loadTemplatePreview } from './useTemplatePreviewViewModel';

const text = ptBR.templates.newBoard;
const repositories = {
  boards: boardRepository,
  columns: columnRepository,
  cards: cardRepository,
  labels: labelRepository,
  checklist: checklistRepository,
};

interface SheetData {
  templateTitle: string;
  content: TemplateContent;
  // Pastas ativas, na ordem da Início (as fixadas primeiro).
  folders: Folder[];
}

// Folha "Novo quadro a partir de X": nome (já com o nome do modelo) e a pasta, escolhida no menu
// nativo da linha "Pasta" (já vem a primeira da Início). "Criar quadro" cria o quadro no fim da
// pasta e o abre. Sem pastas, a folha pede para criar uma na Início.
export function useNewBoardFromTemplateViewModel(templateId: string) {
  const [data, setData] = useState<SheetData | null>(null);
  const [name, setName] = useState('');
  const [folderId, setFolderId] = useState<string | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;
    Promise.all([loadTemplatePreview(templateId), folderRepository.list()])
      .then(([preview, folders]) => {
        if (!isActive) return;
        if (!preview) {
          router.back();
          return;
        }
        setData({ templateTitle: preview.title, content: preview.content, folders });
        setName(preview.title);
        setFolderId(folders[0]?.id ?? null);
      })
      .catch((error: unknown) => {
        console.warn('Falha ao preparar o quadro do modelo.', error);
        if (isActive) setErrorText(ptBR.common.loadError);
      });
    return () => {
      isActive = false;
    };
  }, [templateId]);

  const create = useCallback(async () => {
    const title = name.trim();
    if (!title || !folderId || !data) return;
    try {
      const board = await createBoardFromTemplate(folderId, title, data.content, repositories);
      router.back();
      openRoute({ pathname: '/board/[boardId]', params: { boardId: board.id } });
    } catch (error: unknown) {
      console.warn('Falha ao criar o quadro do modelo.', error);
      setErrorText(ptBR.common.saveError);
    }
  }, [data, folderId, name]);

  const folders = data?.folders ?? [];
  return {
    title: text.title(data?.templateTitle ?? ''),
    name,
    changeName: setName,
    folderOptions: folders.map((folder) => ({ value: folder.id, label: folder.title })),
    folderId,
    changeFolder: setFolderId,
    noFolderText: data && folders.length === 0 ? text.noFolder : null,
    canCreate: name.trim().length > 0 && folderId !== null,
    errorText,
    create,
  };
}
