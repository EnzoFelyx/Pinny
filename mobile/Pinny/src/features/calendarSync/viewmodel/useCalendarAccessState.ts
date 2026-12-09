import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { subscribeToDataChanges } from '@/db/changes';
import type { DestructiveConfirmRequest } from '@/hooks/useDestructiveConfirm';
import { ptBR } from '@/i18n/pt-BR';

import type { CalendarAccess } from '../model/calendarService';
import { calendarSyncDependencies as dependencies } from '../model/calendarSyncDependencies';

const text = ptBR.calendarSync.denied;

// Alerta de acesso ao calendário negado antes, com "Abrir Ajustes" (os dois interruptores da
// Agenda).
export const calendarDeniedRequest: DestructiveConfirmRequest = {
  title: text.title,
  message: text.message,
  confirmLabel: text.openSettings,
  cancelLabel: text.cancel,
  confirmStyle: 'default',
};

// Se uma opção do calendário está ligada (preferência) e o acesso atual ao calendário. Relê quando
// o banco muda (ligar ou desligar) e ao voltar do segundo plano (o acesso pode ter mudado nos
// Ajustes do iPhone).
export function useCalendarAccessState(flag: 'calendarSync' | 'phoneEvents') {
  const [isOn, setIsOn] = useState(false);
  const [access, setAccess] = useState<CalendarAccess>('undetermined');

  useEffect(() => {
    let isActive = true;
    const reload = () => {
      Promise.all([dependencies.preferences.getFlag(flag), dependencies.calendar.getAccess()])
        .then(([value, current]) => {
          if (!isActive) return;
          setIsOn(value);
          setAccess(current);
        })
        .catch((error: unknown) => {
          console.warn('Falha ao ler as opções do calendário.', error);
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
  }, [flag]);

  // Ligado de verdade só com o acesso liberado.
  return { isOn: isOn && access === 'granted', access };
}
