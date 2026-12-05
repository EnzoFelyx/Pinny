import { useEffect, useState } from 'react';

import { subscribeToDataChanges } from '@/db/changes';
import { ptBR } from '@/i18n/pt-BR';

import type { DateRange } from '../model/agendaCalendar';
import { loadAgendaCards } from '../model/agendaData';
import type { AgendaCard } from '../model/agendaRepository';

// Cartões com prazo nos dias à vista. Recarrega ao trocar de mês ou semana e quando o banco muda.
// null = ainda carregando o primeiro intervalo.
export function useAgendaCards({ start, end }: DateRange) {
  const [cards, setCards] = useState<AgendaCard[] | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);
  const startTime = start.getTime();
  const endTime = end.getTime();

  useEffect(() => {
    let isActive = true;
    const range = { start: new Date(startTime), end: new Date(endTime) };
    const reload = () => {
      loadAgendaCards(range)
        .then((result) => {
          if (!isActive) return;
          setCards(result);
          setErrorText(null);
        })
        .catch((error: unknown) => {
          console.warn('Falha ao carregar a agenda.', error);
          if (isActive) setErrorText(ptBR.common.loadError);
        });
    };
    reload();
    const unsubscribe = subscribeToDataChanges(reload);
    return () => {
      isActive = false;
      unsubscribe();
    };
  }, [startTime, endTime]);

  return { cards, errorText };
}
