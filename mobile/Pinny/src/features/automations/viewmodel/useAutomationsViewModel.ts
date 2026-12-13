import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';

import { DEFAULT_ARCHIVE_AFTER_DAYS } from '@/constants/limits';
import { subscribeToDataChanges } from '@/db/changes';
import { boardRepository } from '@/features/board/model/boardRepository';
import { columnRepository } from '@/features/board/model/columnRepository';
import { ptBR } from '@/i18n/pt-BR';
import { openRoute } from '@/navigation/openRoute';

import { automationRepository } from '../model/automationRepository';
import { automationOf, type ColumnAutomation } from '../model/columnAutomation';

const text = ptBR.automations;

interface AutomationsState {
  boardTitle: string;
  columnTitle: string;
  automation: ColumnAutomation;
}

async function loadAutomations(columnId: string): Promise<AutomationsState | null> {
  const column = await columnRepository.getById(columnId);
  if (!column) return null;
  const board = await boardRepository.getById(column.boardId);
  return {
    boardTitle: board?.title ?? '',
    columnTitle: column.title,
    automation: automationOf(column),
  };
}

// Tela "Automações" da coluna (Figma "Pinny · 06 · Automações"): a coluna de concluídos e as duas
// regras. Cada interruptor grava na hora (sem histórico, como "Personalizar pasta"); a escolha
// aparece antes de gravar e volta se a gravação falhar. Os dias abrem a própria folha.
export function useAutomationsViewModel(columnId: string) {
  const [state, setState] = useState<AutomationsState | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;
    const reload = () => {
      loadAutomations(columnId)
        .then((result) => {
          if (!isActive) return;
          // A coluna foi apagada (ex.: desfazer a criação dela): não há o que mostrar.
          if (!result) {
            router.back();
            return;
          }
          setState(result);
          setErrorText(null);
        })
        .catch((error: unknown) => {
          console.warn('Falha ao carregar as automações.', error);
          if (isActive) setErrorText(text.loadError);
        });
    };
    reload();
    const unsubscribe = subscribeToDataChanges(reload);
    return () => {
      isActive = false;
      unsubscribe();
    };
  }, [columnId]);

  const save = useCallback(
    async (patch: Partial<ColumnAutomation>, write: () => Promise<void>) => {
      if (!state) return;
      setState({ ...state, automation: { ...state.automation, ...patch } });
      try {
        await write();
      } catch (error: unknown) {
        console.warn('Falha ao salvar a automação.', error);
        setState(state);
        setErrorText(ptBR.common.saveError);
      }
    },
    [state],
  );

  const setDone = (isDone: boolean) =>
    void save({ isDone }, () => automationRepository.setDone(columnId, isDone));

  const setAutoCheckChecklist = (isEnabled: boolean) =>
    void save({ autoCheckChecklist: isEnabled }, () =>
      automationRepository.setAutoCheckChecklist(columnId, isEnabled),
    );

  // Ligar a regra começa em 7 dias (Figma); os dias mudam na folha.
  const setArchiveEnabled = (isEnabled: boolean) => {
    const days = isEnabled ? DEFAULT_ARCHIVE_AFTER_DAYS : null;
    void save({ archiveAfterDays: days }, () =>
      automationRepository.setArchiveAfterDays(columnId, days),
    );
  };

  const openArchiveDays = () => {
    openRoute({ pathname: '/column/[columnId]/archive-days', params: { columnId } });
  };

  const automation = state?.automation ?? null;
  const archiveDays = automation?.archiveAfterDays ?? null;
  return {
    errorText,
    title: text.title,
    subtitle: state ? text.subtitle(state.boardTitle, state.columnTitle) : '',
    automation,
    checklistHint: text.checklistRuleHint(state?.columnTitle ?? ''),
    archiveHint: archiveDays === null ? text.archiveRuleOff : text.archiveRuleOn(archiveDays),
    setDone,
    setAutoCheckChecklist,
    setArchiveEnabled,
    openArchiveDays,
    goBack: router.back,
  };
}
