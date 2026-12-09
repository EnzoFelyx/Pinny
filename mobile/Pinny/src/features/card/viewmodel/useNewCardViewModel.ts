import { router } from 'expo-router';
import { useCallback, useState } from 'react';

import { DEFAULT_REMINDER_MINUTES } from '@/constants/limits';
import { cardCreatedSignal } from '@/features/board/viewmodel/cardCreatedSignal';
import { historyStore } from '@/features/history/model/historyStore';
import { useNotificationAccess } from '@/features/reminders/viewmodel/useNotificationAccess';
import { ptBR } from '@/i18n/pt-BR';
import { openRoute } from '@/navigation/openRoute';

import { cardRepository } from '../model/cardRepository';
import { initialDueDate } from '../model/deadline';

// Folha "Novo cartão" (etapa 10): o título e, se ligado, o prazo (começa amanhã às 9h, com o
// lembrete padrão de 15 minutos, como na folha "Data e horário"). O cartão entra no fim da coluna
// e no histórico ("Criação"); o quadro é avisado para conferir se o filtro o esconde. Na primeira
// vez que um lembrete é salvo, a folha que explica as notificações abre em seguida.
export function useNewCardViewModel(columnId: string) {
  const [title, setTitle] = useState('');
  // null = sem prazo.
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);
  const access = useNotificationAccess();

  const toggleDueDate = useCallback((isOn: boolean) => {
    setDueDate(isOn ? initialDueDate(null, new Date()) : null);
  }, []);

  const create = async () => {
    const trimmed = title.trim();
    if (!trimmed) return;
    try {
      const card = await cardRepository.create({
        columnId,
        title: trimmed,
        dueAt: dueDate?.toISOString() ?? null,
        reminderMinutes: dueDate ? DEFAULT_REMINDER_MINUTES : null,
      });
      historyStore.record(ptBR.history.actions.createCard, { kind: 'deleteCard', cardId: card.id });
      cardCreatedSignal.emit(card);
      router.back();
      if (dueDate && access === 'undetermined') openRoute('/permissions/notifications');
    } catch (error: unknown) {
      console.warn('Falha ao criar o cartão.', error);
      setErrorText(ptBR.common.saveError);
    }
  };

  return {
    title,
    changeTitle: setTitle,
    hasDueDate: dueDate !== null,
    toggleDueDate,
    dueDate,
    changeDueDate: setDueDate,
    errorText,
    canCreate: title.trim().length > 0,
    create,
  };
}
