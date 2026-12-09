import { useCallback, useState } from 'react';

import type { DestructiveConfirmRequest } from '@/hooks/useDestructiveConfirm';
import { ptBR } from '@/i18n/pt-BR';
import { openRoute } from '@/navigation/openRoute';

import { turnOffCalendarSync, turnOnCalendarSync } from '../model/calendarSync';
import { calendarSyncDependencies as dependencies } from '../model/calendarSyncDependencies';
import { calendarDeniedRequest, useCalendarAccessState } from './useCalendarAccessState';

const text = ptBR.calendarSync;

type PendingAlert = 'denied' | 'turnOff' | null;

const turnOffRequest: DestructiveConfirmRequest = {
  title: text.turnOff.title,
  message: text.turnOff.message,
  confirmLabel: text.turnOff.remove,
  secondaryLabel: text.turnOff.keep,
  cancelLabel: text.turnOff.cancel,
};

// Interruptor "Sincronizar com a agenda do celular" (pé da Agenda; começa desligado). Ligar pede
// a permissão do calendário na hora, com a folha que explica antes (CLAUDE.md, seção 12, regra
// 6); negada antes, oferece os Ajustes. Desligar pergunta se apaga o calendário "Pinny" com os
// eventos (regra 20). Aparece ligado só com a sincronização ligada e o acesso liberado.
export function useCalendarSyncToggle() {
  const { isOn } = useCalendarAccessState('calendarSync');
  const [pendingAlert, setPendingAlert] = useState<PendingAlert>(null);
  const [errorText, setErrorText] = useState<string | null>(null);

  const change = useCallback(async (value: boolean) => {
    setErrorText(null);
    if (!value) {
      setPendingAlert('turnOff');
      return;
    }
    try {
      const current = await dependencies.calendar.getAccess();
      if (current === 'granted') await turnOnCalendarSync(dependencies);
      else if (current === 'denied') setPendingAlert('denied');
      else openRoute({ pathname: '/permissions/calendar', params: { purpose: 'sync' } });
    } catch (error: unknown) {
      console.warn('Falha ao ligar a sincronização do calendário.', error);
      setErrorText(text.errorText);
    }
  }, []);

  const turnOff = useCallback(async (removeEvents: boolean) => {
    setPendingAlert(null);
    try {
      await turnOffCalendarSync(dependencies, removeEvents);
    } catch (error: unknown) {
      console.warn('Falha ao desligar a sincronização do calendário.', error);
      setErrorText(text.errorText);
    }
  }, []);

  const pendingRequest =
    pendingAlert === 'denied'
      ? calendarDeniedRequest
      : pendingAlert === 'turnOff'
        ? turnOffRequest
        : null;

  return {
    label: text.toggle,
    hint: text.toggleHint,
    value: isOn,
    errorText,
    change,
    // Alerta pendente (acesso negado ou desligar), já com o texto.
    alert: pendingRequest,
    confirmAlert: useCallback(() => {
      if (pendingAlert === 'turnOff') {
        void turnOff(true);
        return;
      }
      setPendingAlert(null);
      dependencies.calendar.openSettings().catch((error: unknown) => {
        console.warn('Falha ao abrir os Ajustes.', error);
      });
    }, [pendingAlert, turnOff]),
    keepEvents: useCallback(() => void turnOff(false), [turnOff]),
    cancelAlert: useCallback(() => setPendingAlert(null), []),
  };
}
