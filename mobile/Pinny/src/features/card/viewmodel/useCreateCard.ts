import { router } from 'expo-router';
import { useCallback } from 'react';

import { DEFAULT_REMINDER_MINUTES } from '@/constants/limits';
import { cardCreatedSignal } from '@/features/board/viewmodel/cardCreatedSignal';
import { historyStore } from '@/features/history/model/historyStore';
import { useNotificationAccess } from '@/features/reminders/viewmodel/useNotificationAccess';
import { ptBR } from '@/i18n/pt-BR';
import { openRoute } from '@/navigation/openRoute';

import { type NewCardInput, cardRepository } from '../model/cardRepository';

export type CreateCardInput = Omit<NewCardInput, 'reminderMinutes'>;

// Cria o cartão da folha "Novo cartão" e da tela de voz, do mesmo jeito: no fim da coluna, com o
// lembrete padrão de 15 minutos se tiver prazo, "Criação" no histórico (desfazer apaga) e o aviso
// ao quadro (que confere se o filtro o esconde). Depois fecha a tela e, na primeira vez com
// lembrete, abre a folha que explica as notificações. Erros sobem para quem chamou.
export function useCreateCard() {
  const access = useNotificationAccess();

  return useCallback(
    async (input: CreateCardInput) => {
      const hasDueDate = input.dueAt != null;
      const card = await cardRepository.create({
        ...input,
        reminderMinutes: hasDueDate ? DEFAULT_REMINDER_MINUTES : null,
      });
      historyStore.record(ptBR.history.actions.createCard, { kind: 'deleteCard', cardId: card.id });
      cardCreatedSignal.emit(card);
      router.back();
      if (hasDueDate && access === 'undetermined') openRoute('/permissions/notifications');
      return card;
    },
    [access],
  );
}
