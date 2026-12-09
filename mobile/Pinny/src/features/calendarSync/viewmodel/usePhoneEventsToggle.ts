import { useCallback, useEffect, useState } from 'react';

import { subscribeToDataChanges } from '@/db/changes';
import { ptBR } from '@/i18n/pt-BR';
import { openRoute } from '@/navigation/openRoute';

import { calendarSyncDependencies as dependencies } from '../model/calendarSyncDependencies';
import { loadPhoneCalendars, setPhoneEventsOn } from '../model/phoneEvents';
import { calendarDeniedRequest, useCalendarAccessState } from './useCalendarAccessState';

const text = ptBR.calendarSync.events;

// "Mostrar eventos do celular" (pé da Agenda; começa desligado, decisão do autor de 2026-12-08):
// os eventos dos calendários escolhidos aparecem na Agenda, só para ver. Ligar pede a permissão do
// calendário na hora, com a folha que explica antes (CLAUDE.md, seção 12, regra 6); negada antes,
// oferece os Ajustes. Ligado, a linha "Calendários · 3 de 5" abre a escolha dos calendários.
export function usePhoneEventsToggle() {
  const { isOn } = useCalendarAccessState('phoneEvents');
  const [isDeniedAlertOpen, setIsDeniedAlertOpen] = useState(false);
  const [counts, setCounts] = useState<{ chosen: number; total: number } | null>(null);

  useEffect(() => {
    if (!isOn) return undefined;
    let isActive = true;
    const reload = () => {
      loadPhoneCalendars(dependencies)
        .then(({ calendars, chosenIds }) => {
          if (isActive) setCounts({ chosen: chosenIds.length, total: calendars.length });
        })
        .catch((error: unknown) => {
          console.warn('Falha ao ler os calendários do iPhone.', error);
        });
    };
    reload();
    const unsubscribe = subscribeToDataChanges(reload);
    return () => {
      isActive = false;
      unsubscribe();
    };
  }, [isOn]);

  const change = useCallback(async (value: boolean) => {
    try {
      if (!value) {
        await setPhoneEventsOn(dependencies, false);
        return;
      }
      const access = await dependencies.calendar.getAccess();
      if (access === 'granted') await setPhoneEventsOn(dependencies, true);
      else if (access === 'denied') setIsDeniedAlertOpen(true);
      else openRoute({ pathname: '/permissions/calendar', params: { purpose: 'events' } });
    } catch (error: unknown) {
      console.warn('Falha ao mudar "Mostrar eventos do celular".', error);
    }
  }, []);

  return {
    label: text.toggle,
    hint: text.toggleHint,
    value: isOn,
    change,
    // Linha dos calendários (só com a opção ligada).
    calendars:
      isOn && counts
        ? {
            label: text.calendars,
            value: text.calendarsValue(counts.chosen, counts.total),
            accessibilityLabel: text.calendarsA11y(counts.chosen, counts.total),
          }
        : null,
    openCalendars: useCallback(() => openRoute({ pathname: '/agenda/calendars' }), []),
    alert: isDeniedAlertOpen ? calendarDeniedRequest : null,
    openSettings: useCallback(() => {
      setIsDeniedAlertOpen(false);
      dependencies.calendar.openSettings().catch((error: unknown) => {
        console.warn('Falha ao abrir os Ajustes.', error);
      });
    }, []),
    closeAlert: useCallback(() => setIsDeniedAlertOpen(false), []),
  };
}
