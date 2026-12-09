import { router } from 'expo-router';
import { useCallback, useState } from 'react';

import { ptBR } from '@/i18n/pt-BR';
import { openRoute } from '@/navigation/openRoute';

import type { Priority } from '../model/card.types';
import { initialDueDate } from '../model/deadline';
import { useCreateCard } from './useCreateCard';

// O que o "Editar" da tela de voz traz já preenchido.
export interface NewCardPrefill {
  title?: string;
  description?: string;
  dueAt?: string;
  priority?: Priority;
}

// Folha "Novo cartão" (etapa 10): o título e, se ligado, o prazo (começa amanhã às 9h, como na
// folha "Data e horário"). Vinda do "Editar" da voz, já abre preenchida; a descrição e a
// prioridade ditas vão junto no cartão. O microfone fecha a folha e abre a tela de voz.
export function useNewCardViewModel(columnId: string, prefill: NewCardPrefill = {}) {
  const [title, setTitle] = useState(prefill.title ?? '');
  const [description, setDescription] = useState(prefill.description ?? '');
  // null = sem prazo.
  const [dueDate, setDueDate] = useState<Date | null>(() =>
    prefill.dueAt ? new Date(prefill.dueAt) : null,
  );
  const [errorText, setErrorText] = useState<string | null>(null);
  const createCard = useCreateCard();

  const toggleDueDate = useCallback((isOn: boolean) => {
    setDueDate(isOn ? initialDueDate(null, new Date()) : null);
  }, []);

  const create = async () => {
    const trimmed = title.trim();
    if (!trimmed) return;
    try {
      await createCard({
        columnId,
        title: trimmed,
        description: description.trim(),
        priority: prefill.priority ?? null,
        dueAt: dueDate?.toISOString() ?? null,
      });
    } catch (error: unknown) {
      console.warn('Falha ao criar o cartão.', error);
      setErrorText(ptBR.common.saveError);
    }
  };

  const openVoice = useCallback(() => {
    router.back();
    openRoute({ pathname: '/card/voice', params: { columnId } });
  }, [columnId]);

  return {
    title,
    changeTitle: setTitle,
    // A descrição só aparece quando a voz trouxe uma.
    hasDescription: (prefill.description ?? '').length > 0,
    description,
    changeDescription: setDescription,
    priority: prefill.priority ?? null,
    hasDueDate: dueDate !== null,
    toggleDueDate,
    dueDate,
    changeDueDate: setDueDate,
    errorText,
    canCreate: title.trim().length > 0,
    create,
    openVoice,
  };
}
