import type { PreferencesRepository } from '@/features/settings/model/preferencesRepository';

import { diffEvents, type PlannedEvent, planEvents } from './calendarEventPlan';
import type { CalendarService } from './calendarService';
import type { CalendarSyncRepository } from './calendarSyncRepository';

export interface CalendarSyncDependencies {
  repository: CalendarSyncRepository;
  calendar: CalendarService;
  preferences: Pick<PreferencesRepository, 'getFlag' | 'setFlag' | 'getText' | 'setText'>;
}

async function createEvent(
  { repository, calendar }: CalendarSyncDependencies,
  calendarId: string,
  event: PlannedEvent,
): Promise<void> {
  const eventId = await calendar.createEvent(calendarId, event);
  await repository.saveSynced({ cardId: event.cardId, eventId, fingerprint: event.fingerprint });
}

// Deixa o calendário "Pinny" do iPhone igual aos prazos do banco: cria, atualiza e apaga só o que
// mudou. Não faz nada com a sincronização desligada ou sem acesso ao calendário. Se o calendário
// sumiu (apagado no app Calendário), cria outro e coloca tudo de novo. Devolve quantos eventos
// mudaram.
export async function syncCalendar(dependencies: CalendarSyncDependencies): Promise<number> {
  const { repository, calendar, preferences } = dependencies;
  if (!(await preferences.getFlag('calendarSync'))) return 0;
  if ((await calendar.getAccess()) !== 'granted') return 0;

  const { calendarId, isNew } = await calendar.ensureCalendar(
    await preferences.getText('calendarId'),
  );
  if (isNew) {
    await repository.clearSynced();
    await preferences.setText('calendarId', calendarId);
  }

  const [candidates, synced] = await Promise.all([
    repository.listCandidates(),
    repository.listSynced(),
  ]);
  const changes = diffEvents(planEvents(candidates), synced);
  for (const event of changes.remove) {
    await calendar.deleteEvent(event.eventId);
    await repository.removeSynced(event.cardId);
  }
  for (const { eventId, event } of changes.update) {
    if (await calendar.updateEvent(eventId, event)) {
      await repository.saveSynced({
        cardId: event.cardId,
        eventId,
        fingerprint: event.fingerprint,
      });
    } else {
      // Apagado à mão no app Calendário: volta como evento novo.
      await createEvent(dependencies, calendarId, event);
    }
  }
  for (const event of changes.create) await createEvent(dependencies, calendarId, event);
  return changes.remove.length + changes.update.length + changes.create.length;
}

// Liga a sincronização: a próxima rodada (logo depois da mudança no banco) cria o calendário e
// os eventos.
export async function turnOnCalendarSync({
  preferences,
}: Pick<CalendarSyncDependencies, 'preferences'>): Promise<void> {
  await preferences.setFlag('calendarSync', true);
}

// Desliga a sincronização. Com removeEvents, apaga o calendário "Pinny" com os eventos que o app
// criou (CLAUDE.md, seção 12, regra 20); sem, os eventos ficam no iPhone como estão e voltam a ser
// atualizados se a sincronização for ligada de novo.
export async function turnOffCalendarSync(
  { repository, calendar, preferences }: CalendarSyncDependencies,
  removeEvents: boolean,
): Promise<void> {
  await preferences.setFlag('calendarSync', false);
  if (!removeEvents) return;
  const calendarId = await preferences.getText('calendarId');
  if (calendarId) await calendar.deleteCalendar(calendarId);
  await repository.clearSynced();
  await preferences.setText('calendarId', null);
}
