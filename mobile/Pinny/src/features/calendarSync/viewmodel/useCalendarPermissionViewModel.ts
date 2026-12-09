import { router } from 'expo-router';
import { useCallback, useState } from 'react';

import { turnOnCalendarSync } from '../model/calendarSync';
import { calendarSyncDependencies as dependencies } from '../model/calendarSyncDependencies';
import { setPhoneEventsOn } from '../model/phoneEvents';

// O que a folha vai ligar depois do pedido: a sincronização ou "Mostrar eventos do celular".
export type CalendarPermissionPurpose = 'sync' | 'events';

// Folha que explica o calendário antes do pedido do sistema (aberta ao ligar a sincronização ou
// "Mostrar eventos do celular" pela primeira vez). "Continuar" mostra o pedido; liberado, liga o
// que foi pedido. "Agora não" só fecha: continua desligado e o app funciona normalmente.
export function useCalendarPermissionViewModel(purpose: CalendarPermissionPurpose = 'sync') {
  const [isAsking, setIsAsking] = useState(false);

  const allow = useCallback(async () => {
    setIsAsking(true);
    try {
      if (await dependencies.calendar.requestAccess()) {
        if (purpose === 'events') await setPhoneEventsOn(dependencies, true);
        else await turnOnCalendarSync(dependencies);
      }
    } catch (error: unknown) {
      console.warn('Falha ao pedir a permissão do calendário.', error);
    }
    router.back();
  }, [purpose]);

  return { isAsking, allow, dismiss: router.back };
}
