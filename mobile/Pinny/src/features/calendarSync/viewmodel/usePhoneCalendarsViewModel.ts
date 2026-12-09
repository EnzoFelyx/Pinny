import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';

import { ptBR } from '@/i18n/pt-BR';

import type { PhoneCalendar } from '../model/calendarService';
import { calendarSyncDependencies as dependencies } from '../model/calendarSyncDependencies';
import { loadPhoneCalendars, saveChosenCalendars } from '../model/phoneEvents';

const text = ptBR.calendarSync.events;

// Folha "Calendários na Agenda": os calendários do iPhone (sem o "Pinny") como caixas de seleção.
// Cada toque já grava (a Agenda atualiza por trás). Começa com os sugeridos: sem aniversários nem
// calendários assinados, como Feriados.
export function usePhoneCalendarsViewModel() {
  const [calendars, setCalendars] = useState<PhoneCalendar[] | null>(null);
  const [chosenIds, setChosenIds] = useState<readonly string[]>([]);

  useEffect(() => {
    let isActive = true;
    loadPhoneCalendars(dependencies)
      .then((choice) => {
        if (!isActive) return;
        setCalendars(choice.calendars);
        setChosenIds(choice.chosenIds);
      })
      .catch((error: unknown) => {
        console.warn('Falha ao ler os calendários do iPhone.', error);
        if (isActive) setCalendars([]);
      });
    return () => {
      isActive = false;
    };
  }, []);

  const toggle = useCallback(
    (calendarId: string) => {
      const next = chosenIds.includes(calendarId)
        ? chosenIds.filter((id) => id !== calendarId)
        : [...chosenIds, calendarId];
      setChosenIds(next);
      saveChosenCalendars(dependencies, next).catch((error: unknown) => {
        console.warn('Falha ao guardar os calendários escolhidos.', error);
      });
    },
    [chosenIds],
  );

  return {
    title: text.sheetTitle,
    hint: text.sheetHint,
    emptyText: calendars?.length === 0 ? text.empty : null,
    doneLabel: text.done,
    calendars: (calendars ?? []).map((calendar) => ({
      id: calendar.id,
      title: calendar.title,
      color: calendar.color,
      isChosen: chosenIds.includes(calendar.id),
    })),
    toggle,
    done: router.back,
  };
}
