import { archiveFolder } from '@/features/folders/model/folderArchive';
import { createPreferencesRepository } from '@/features/settings/model/preferencesRepository';
import { createTestRepositories, seedBoard, type TestRepositories } from '@/test/testRepositories';

import {
  type CalendarCandidate,
  diffEvents,
  type PlannedEvent,
  planEvents,
} from './calendarEventPlan';
import type { CalendarAccess, CalendarService } from './calendarService';
import {
  type CalendarSyncDependencies,
  syncCalendar,
  turnOffCalendarSync,
  turnOnCalendarSync,
} from './calendarSync';
import { createCalendarSyncRepository } from './calendarSyncRepository';

function candidate(overrides: Partial<CalendarCandidate> = {}): CalendarCandidate {
  return {
    cardId: 'card-1',
    title: 'Enviar proposta',
    dueAt: '2026-05-18T10:00:00-03:00',
    isDone: false,
    boardTitle: 'Estúdio criativo',
    columnTitle: 'Em andamento',
    ...overrides,
  };
}

// Calendário de mentira: guarda os eventos num mapa e o calendário "Pinny" num id.
function fakeCalendar(access: CalendarAccess = 'granted') {
  const events = new Map<string, PlannedEvent>();
  const state = { calendarId: null as string | null, created: 0, nextEvent: 0 };
  const service: CalendarService = {
    getAccess: () => Promise.resolve(access),
    requestAccess: () => Promise.resolve(true),
    ensureCalendar: (storedId) => {
      if (storedId && storedId === state.calendarId) {
        return Promise.resolve({ calendarId: storedId, isNew: false });
      }
      state.created += 1;
      state.calendarId = `calendar-${state.created}`;
      events.clear();
      return Promise.resolve({ calendarId: state.calendarId, isNew: true });
    },
    createEvent: (_calendarId, event) => {
      state.nextEvent += 1;
      const id = `event-${state.nextEvent}`;
      events.set(id, event);
      return Promise.resolve(id);
    },
    updateEvent: (eventId, event) => {
      if (!events.has(eventId)) return Promise.resolve(false);
      events.set(eventId, event);
      return Promise.resolve(true);
    },
    deleteEvent: (eventId) => {
      events.delete(eventId);
      return Promise.resolve();
    },
    deleteCalendar: () => {
      state.calendarId = null;
      events.clear();
      return Promise.resolve();
    },
    openSettings: () => Promise.resolve(),
    listPhoneCalendars: () => Promise.resolve([]),
    listPhoneEvents: () => Promise.resolve([]),
    openPhoneEvent: () => Promise.resolve(),
  };
  return { service, events, state };
}

describe('planEvents', () => {
  test('a deadline becomes a 30-minute event with the board and column in the notes', () => {
    const [event] = planEvents([candidate()]);

    expect(event?.title).toBe('Enviar proposta');
    expect(event?.startDate.toISOString()).toBe('2026-05-18T13:00:00.000Z');
    expect(event?.endDate.toISOString()).toBe('2026-05-18T13:30:00.000Z');
    expect(event?.notes).toBe('Estúdio criativo · Em andamento');
  });

  test('a completed card stays, marked as done', () => {
    expect(planEvents([candidate({ isDone: true })])[0]?.notes).toBe(
      'Estúdio criativo · Em andamento · Concluído',
    );
  });
});

describe('diffEvents', () => {
  test('creates the new, updates the changed and removes the ones that should be gone', () => {
    const [kept, changed, added] = planEvents([
      candidate({ cardId: 'kept' }),
      candidate({ cardId: 'changed', title: 'Novo título' }),
      candidate({ cardId: 'added' }),
    ]);
    const synced = [
      { cardId: 'kept', eventId: 'e1', fingerprint: kept!.fingerprint },
      { cardId: 'changed', eventId: 'e2', fingerprint: 'antigo' },
      { cardId: 'gone', eventId: 'e3', fingerprint: 'x' },
    ];

    const changes = diffEvents([kept!, changed!, added!], synced);

    expect(changes.create.map((event) => event.cardId)).toEqual(['added']);
    expect(changes.update).toEqual([{ eventId: 'e2', event: changed }]);
    expect(changes.remove.map((event) => event.cardId)).toEqual(['gone']);
  });
});

describe('syncCalendar', () => {
  let repositories: TestRepositories;
  let calendar: ReturnType<typeof fakeCalendar>;
  let dependencies: CalendarSyncDependencies;

  beforeEach(async () => {
    repositories = createTestRepositories();
    calendar = fakeCalendar();
    dependencies = {
      repository: createCalendarSyncRepository(repositories.database),
      calendar: calendar.service,
      preferences: createPreferencesRepository(repositories.database),
    };
    await turnOnCalendarSync(dependencies);
  });

  async function seedDue(title: string) {
    const { todo, folder } = await seedBoard(repositories);
    const card = await repositories.cards.create({
      columnId: todo.id,
      title,
      dueAt: '2026-05-18T10:00:00-03:00',
    });
    return { card, folder };
  }

  test('does nothing while the sync is off or the calendar is not allowed', async () => {
    await seedDue('Dentista');
    await turnOffCalendarSync(dependencies, false);
    expect(await syncCalendar(dependencies)).toBe(0);

    await turnOnCalendarSync(dependencies);
    expect(await syncCalendar({ ...dependencies, calendar: fakeCalendar('denied').service })).toBe(
      0,
    );
    expect(calendar.events.size).toBe(0);
  });

  test('creates the Pinny calendar and one event per deadline, then only what changed', async () => {
    const { card } = await seedDue('Dentista');

    expect(await syncCalendar(dependencies)).toBe(1);
    expect(await syncCalendar(dependencies)).toBe(0);

    await repositories.cards.update(card.id, { title: 'Dentista às 10h' });
    expect(await syncCalendar(dependencies)).toBe(1);
    expect([...calendar.events.values()].map((event) => event.title)).toEqual(['Dentista às 10h']);
    expect(calendar.state.created).toBe(1);
  });

  test('removes the events of archived cards, cards without deadline and archived folders', async () => {
    const { card } = await seedDue('Sem prazo');
    const archived = await seedDue('Arquivado');
    const inFolder = await seedDue('Na pasta');
    await syncCalendar(dependencies);

    await repositories.cards.update(card.id, { dueAt: null });
    await repositories.cards.update(archived.card.id, { archivedAt: new Date().toISOString() });
    await archiveFolder(inFolder.folder.id, repositories.folders);
    await syncCalendar(dependencies);

    expect(calendar.events.size).toBe(0);
  });

  test('an event deleted by hand in the Calendar app comes back', async () => {
    const { card } = await seedDue('Mercado');
    await syncCalendar(dependencies);
    calendar.events.clear();

    await repositories.cards.update(card.id, { title: 'Mercado e feira' });
    await syncCalendar(dependencies);

    expect([...calendar.events.values()].map((event) => event.title)).toEqual(['Mercado e feira']);
  });

  test('a Pinny calendar deleted by hand is created again with every event', async () => {
    await seedDue('Mercado');
    await syncCalendar(dependencies);
    calendar.state.calendarId = null;

    await syncCalendar(dependencies);

    expect(calendar.state.created).toBe(2);
    expect(calendar.events.size).toBe(1);
  });

  test('turning off can keep the events or delete the Pinny calendar', async () => {
    await seedDue('Mercado');
    await syncCalendar(dependencies);

    await turnOffCalendarSync(dependencies, false);
    expect(calendar.events.size).toBe(1);

    await turnOffCalendarSync(dependencies, true);
    expect(calendar.state.calendarId).toBeNull();
    expect(await dependencies.repository.listSynced()).toEqual([]);
    expect(await dependencies.preferences.getText('calendarId')).toBeNull();
  });
});
