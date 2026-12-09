import { router, usePreventRemove } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';

import { DEFAULT_REMINDER_MINUTES, REMINDER_OPTIONS_MINUTES } from '@/constants/limits';

import { historyStore } from '@/features/history/model/historyStore';
import type { DestructiveConfirmRequest } from '@/hooks/useDestructiveConfirm';
import {
  type NotificationAccess,
  notificationService,
} from '@/features/reminders/model/notificationService';
import { ptBR } from '@/i18n/pt-BR';
import { openRoute } from '@/navigation/openRoute';

import type { CardPatch } from '../model/cardRepository';
import { cardRepository } from '../model/cardRepository';
import { updateCardFields } from '../model/cardEdits';
import { initialDueDate } from '../model/deadline';

const text = ptBR.card.dueDate;

// Valor de cada opção no menu nativo ("none" = sem lembrete).
const NO_REMINDER = 'none';
const reminderOptions = [...REMINDER_OPTIONS_MINUTES.map(String), NO_REMINDER].map((value) => ({
  value,
  label: text.reminderOptions[value as keyof typeof text.reminderOptions],
}));

function toReminderValue(minutes: number | null): string {
  return minutes === null ? NO_REMINDER : String(minutes);
}

function fromReminderValue(value: string): number | null {
  return value === NO_REMINDER ? null : Number(value);
}

const DISCARD_REQUEST: DestructiveConfirmRequest = {
  title: text.discardTitle,
  message: text.discardMessage,
  confirmLabel: text.discardConfirm,
  cancelLabel: text.discardCancel,
};

// Folha "Data e horário" do cartão. O calendário e o lembrete mudam só o rascunho (cada toque
// gravaria uma ação no histórico); "Salvar" grava o prazo com o lembrete e "Remover prazo" apaga
// os dois, com desfazer. Prazo novo já vem com o lembrete de 15 minutos (Figma). Na primeira vez
// que um lembrete é salvo, a folha "Ative as notificações" abre em seguida (antes do pedido do
// iOS); com as notificações desligadas no iPhone, a folha avisa e oferece "Abrir Ajustes".
// Puxar para fechar com o rascunho diferente do que abriu pede "Descartar alterações?" (padrão do
// iOS para folhas com edição não salva); sem mudança, fecha direto.
export function useCardDueDateViewModel(cardId: string) {
  const [initial, setInitial] = useState<Date | null>(null);
  const [draft, setDraft] = useState<Date | null>(null);
  const [hasDueDate, setHasDueDate] = useState(false);
  const [initialReminder, setInitialReminder] = useState<number | null>(null);
  const [reminder, setReminder] = useState<number | null>(null);
  const [access, setAccess] = useState<NotificationAccess | null>(null);
  // Ao fechar, abre a folha que explica as notificações (primeira vez com lembrete).
  const [isAskingAccessNext, setIsAskingAccessNext] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [isDiscardAsked, setIsDiscardAsked] = useState(false);
  // Salvou, removeu ou descartou: a folha fecha sem a trava (o efeito abaixo volta depois que a
  // trava sai, num novo render).
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    let isActive = true;
    cardRepository
      .getById(cardId)
      .then((card) => {
        if (!isActive) return;
        if (!card) {
          router.back();
          return;
        }
        const start = initialDueDate(card.dueAt, new Date());
        setInitial(start);
        setDraft(start);
        setHasDueDate(card.dueAt !== null);
        const startReminder = card.dueAt ? card.reminderMinutes : DEFAULT_REMINDER_MINUTES;
        setInitialReminder(startReminder);
        setReminder(startReminder);
      })
      .catch((error: unknown) => {
        console.warn('Falha ao carregar o prazo.', error);
        if (isActive) setErrorText(text.loadError);
      });
    return () => {
      isActive = false;
    };
  }, [cardId]);

  useEffect(() => {
    let isActive = true;
    notificationService
      .getAccess()
      .then((result) => {
        if (isActive) setAccess(result);
      })
      .catch((error: unknown) => {
        console.warn('Falha ao ler a permissão de notificações.', error);
      });
    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    if (!isClosing) return;
    router.back();
    if (isAskingAccessNext) openRoute('/permissions/notifications');
  }, [isClosing, isAskingAccessNext]);

  const hasChanges =
    (draft !== null && initial !== null && draft.getTime() !== initial.getTime()) ||
    reminder !== initialReminder;
  usePreventRemove(hasChanges && !isClosing, () => setIsDiscardAsked(true));

  const saveDueAt = async (patch: Pick<CardPatch, 'dueAt' | 'reminderMinutes'>) => {
    try {
      const undo = await updateCardFields(cardId, patch, cardRepository);
      if (undo) historyStore.record(ptBR.history.actions.editCard, undo);
      setIsAskingAccessNext(patch.reminderMinutes != null && access === 'undetermined');
      setIsClosing(true);
    } catch (error: unknown) {
      console.warn('Falha ao salvar o prazo.', error);
      setErrorText(ptBR.common.saveError);
    }
  };

  const save = () => {
    if (draft) void saveDueAt({ dueAt: draft.toISOString(), reminderMinutes: reminder });
  };
  const remove = () => {
    void saveDueAt({ dueAt: null, reminderMinutes: null });
  };

  const confirmDiscard = useCallback(() => {
    setIsDiscardAsked(false);
    setIsClosing(true);
  }, []);
  const cancelDiscard = useCallback(() => setIsDiscardAsked(false), []);

  return {
    isLoading: draft === null && errorText === null,
    errorText,
    selection: draft,
    changeDate: setDraft,
    canRemove: hasDueDate,
    reminderOptions,
    reminderValue: toReminderValue(reminder),
    changeReminder: useCallback((value: string) => setReminder(fromReminderValue(value)), []),
    // Notificações desligadas no iPhone e um lembrete escolhido: o aviso e "Abrir Ajustes".
    isNotificationsOff: access === 'denied' && reminder !== null,
    openSettings: useCallback(() => {
      notificationService.openSettings().catch((error: unknown) => {
        console.warn('Falha ao abrir os Ajustes.', error);
      });
    }, []),
    save,
    remove,
    discardRequest: isDiscardAsked ? DISCARD_REQUEST : null,
    confirmDiscard,
    cancelDiscard,
  };
}
