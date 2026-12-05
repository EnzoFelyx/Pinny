import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';

import { boardRepository } from '@/features/board/model/boardRepository';
import { columnRepository } from '@/features/board/model/columnRepository';
import { labelRepository } from '@/features/board/model/labelRepository';
import { cardRepository } from '@/features/card/model/cardRepository';
import { checklistRepository } from '@/features/card/model/checklistRepository';
import { snackbarStore } from '@/features/feedback/model/snackbarStore';
import { ptBR } from '@/i18n/pt-BR';

import { countBoardCards, saveBoardAsTemplate } from '../model/templateBoards';
import { templateRepository } from '../model/templateRepository';
import { useTemplateNameCheck } from './useTemplateNameCheck';

const text = ptBR.templates.saveFromBoard;
const repositories = {
  columns: columnRepository,
  cards: cardRepository,
  labels: labelRepository,
  checklist: checklistRepository,
  templates: templateRepository,
};

// Folha "Salvar como modelo" (no "…" do quadro): o nome já vem com o do quadro. Guarda as colunas
// e as etiquetas e, com "Incluir os cartões" (ligado por padrão, decisão do autor de 2026-12-04),
// os cartões ativos; fecha a folha e avisa que o modelo está em "Meus modelos". Quadro sem
// cartões não mostra o interruptor.
export function useSaveTemplateViewModel(boardId: string) {
  const [name, setName] = useState('');
  const [cardCount, setCardCount] = useState(0);
  const [includeCards, setIncludeCards] = useState(true);
  const [errorText, setErrorText] = useState<string | null>(null);
  const { isTaken: isNameTaken, isTakenNow: isNameTakenNow } = useTemplateNameCheck(name);

  useEffect(() => {
    let isActive = true;
    Promise.all([boardRepository.getById(boardId), countBoardCards(boardId, repositories)])
      .then(([board, count]) => {
        if (!isActive) return;
        if (board) setName(board.title);
        setCardCount(count);
      })
      .catch((error: unknown) => {
        console.warn('Falha ao carregar o quadro.', error);
      });
    return () => {
      isActive = false;
    };
  }, [boardId]);

  const save = useCallback(async () => {
    const title = name.trim();
    if (!title) return;
    try {
      if (await isNameTakenNow(title)) {
        setErrorText(ptBR.templates.saveFromBoard.nameTaken);
        return;
      }
      const template = await saveBoardAsTemplate(
        boardId,
        title,
        { includeCards: includeCards && cardCount > 0 },
        repositories,
      );
      if (!template) {
        setErrorText(ptBR.common.saveError);
        return;
      }
      router.back();
      snackbarStore.show(text.saved);
    } catch (error: unknown) {
      console.warn('Falha ao salvar o modelo.', error);
      setErrorText(ptBR.common.saveError);
    }
  }, [boardId, name, includeCards, cardCount, isNameTakenNow]);

  return {
    name,
    changeName: setName,
    canSave: name.trim().length > 0 && !isNameTaken,
    // null = o quadro não tem cartões (o interruptor não aparece).
    includeCards:
      cardCount > 0
        ? {
            label: text.includeCards,
            hint: text.includeCardsHint(cardCount),
            value: includeCards,
            change: setIncludeCards,
          }
        : null,
    errorText: isNameTaken ? ptBR.templates.saveFromBoard.nameTaken : errorText,
    save,
  };
}
