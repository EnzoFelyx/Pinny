import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { subscribeToDataChanges } from '@/db/changes';
import { calendarSyncDependencies } from '@/features/calendarSync/model/calendarSyncDependencies';
import { loadPhoneEvents, type PhoneEventsResult } from '@/features/calendarSync/model/phoneEvents';

import type { DateRange } from '../model/agendaCalendar';

// Eventos do iPhone nos dias à vista ("Mostrar eventos do celular"). Recarrega ao trocar de mês ou
// semana, quando o banco muda (ex.: ligar a opção ou escolher os calendários) e ao voltar do
// segundo plano (o usuário pode ter mudado eventos no app Calendário). null = desligado ou sem
// acesso: a Agenda mostra só os cartões.
export function useAgendaPhoneEvents({ start, end }: DateRange): PhoneEventsResult | null {
  const [result, setResult] = useState<PhoneEventsResult | null>(null);
  const startTime = start.getTime();
  const endTime = end.getTime();

  useEffect(() => {
    let isActive = true;
    const reload = () => {
      loadPhoneEvents(calendarSyncDependencies, new Date(startTime), new Date(endTime))
        .then((loaded) => {
          if (isActive) setResult(loaded);
        })
        .catch((error: unknown) => {
          // Sem os eventos do iPhone, a Agenda continua com os cartões.
          console.warn('Falha ao ler os eventos do iPhone.', error);
          if (isActive) setResult(null);
        });
    };
    reload();
    const unsubscribe = subscribeToDataChanges(reload);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') reload();
    });
    return () => {
      isActive = false;
      unsubscribe();
      subscription.remove();
    };
  }, [startTime, endTime]);

  return result;
}
