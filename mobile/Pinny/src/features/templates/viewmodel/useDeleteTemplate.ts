import { useCallback, useMemo, useState } from 'react';

import { snackbarStore } from '@/features/feedback/model/snackbarStore';
import { historyStore } from '@/features/history/model/historyStore';
import { useUndoNotice } from '@/features/history/viewmodel/useUndoNotice';
import type { DestructiveConfirmRequest } from '@/hooks/useDestructiveConfirm';
import { ptBR } from '@/i18n/pt-BR';

import type { SavedTemplate } from '../model/template.types';
import { templateRepository } from '../model/templateRepository';

const text = ptBR.templates;

// "Apagar" de um modelo salvo: alerta nativo, apaga e registra no histórico (chacoalhar ou
// snackbar desfazem). Os quadros criados com o modelo não mudam.
export function useDeleteTemplate() {
  const notifyUndoable = useUndoNotice();
  const [pending, setPending] = useState<SavedTemplate | null>(null);

  const request = useCallback((templateId: string) => {
    templateRepository
      .getById(templateId)
      .then((template) => {
        if (template) setPending(template);
      })
      .catch((error: unknown) => {
        console.warn('Falha ao preparar a exclusão do modelo.', error);
        snackbarStore.show(ptBR.common.saveError);
      });
  }, []);
  const cancel = useCallback(() => setPending(null), []);

  const confirm = useCallback(async () => {
    const target = pending;
    setPending(null);
    if (!target) return;
    try {
      await templateRepository.remove(target.id);
      historyStore.record(ptBR.history.actions.deleteTemplate, {
        kind: 'restoreTemplate',
        template: target,
      });
      await notifyUndoable(text.deleted);
    } catch (error: unknown) {
      console.warn('Falha ao apagar o modelo.', error);
      snackbarStore.show(ptBR.common.saveError);
    }
  }, [pending, notifyUndoable]);

  const confirmRequest = useMemo<DestructiveConfirmRequest | null>(
    () =>
      pending
        ? {
            title: text.deleteTitle(pending.title),
            message: text.deleteMessage,
            confirmLabel: text.deleteConfirm,
            cancelLabel: text.deleteCancel,
          }
        : null,
    [pending],
  );

  return { confirmRequest, request, cancel, confirm };
}
