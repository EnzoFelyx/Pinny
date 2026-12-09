import { createPreferencesRepository } from '@/features/settings/model/preferencesRepository';
import { createTestRepositories } from '@/test/testRepositories';

import type { CalendarAccess, CalendarService, PhoneCalendar, PhoneEvent } from './calendarService';
import {
  chosenCalendarIds,
  loadPhoneEvents,
  saveChosenCalendars,
  setPhoneEventsOn,
} from './phoneEvents';

const calendars: PhoneCalendar[] = [
  { id: 'home', title: 'Casa', color: '#3366FF', isSuggested: true },
  { id: 'work', title: 'Trabalho', color: '#FF9900', isSuggested: true },
  { id: 'holidays', title: 'Feriados', color: '#33AA33', isSuggested: false },
];

const START = new Date(2026, 4, 1);
const END = new Date(2026, 5, 1);

function fakeService(access: CalendarAccess = 'granted') {
  const listPhoneEvents = jest.fn((ids: readonly string[]): Promise<PhoneEvent[]> =>
    Promise.resolve(
      ids.map((id) => ({
        id: `event-${id}`,
        calendarId: id,
        title: `Evento ${id}`,
        startDate: new Date(2026, 4, 18, 10).toISOString(),
        endDate: new Date(2026, 4, 18, 11).toISOString(),
        isAllDay: false,
      })),
    ),
  );
  const service = {
    getAccess: () => Promise.resolve(access),
    listPhoneCalendars: (pinnyId: string | null) =>
      Promise.resolve(calendars.filter((calendar) => calendar.id !== pinnyId)),
    listPhoneEvents,
  } as unknown as CalendarService;
  return { service, listPhoneEvents };
}

describe('chosenCalendarIds', () => {
  test('starts with the suggested ones: no birthdays or subscribed calendars', () => {
    expect(chosenCalendarIds(calendars, null)).toEqual(['home', 'work']);
  });

  test('keeps the choice, dropping calendars that no longer exist', () => {
    expect(chosenCalendarIds(calendars, JSON.stringify(['holidays', 'gone']))).toEqual([
      'holidays',
    ]);
  });

  test('a broken stored value goes back to the suggested ones', () => {
    expect(chosenCalendarIds(calendars, '{nope')).toEqual(['home', 'work']);
  });
});

describe('loadPhoneEvents', () => {
  function dependencies(access: CalendarAccess = 'granted') {
    const { database } = createTestRepositories();
    const fake = fakeService(access);
    return {
      fake,
      deps: { calendar: fake.service, preferences: createPreferencesRepository(database) },
    };
  }

  test('nothing while "Mostrar eventos do celular" is off or the calendar is not allowed', async () => {
    const off = dependencies();
    expect(await loadPhoneEvents(off.deps, START, END)).toBeNull();

    const denied = dependencies('denied');
    await setPhoneEventsOn(denied.deps, true);
    expect(await loadPhoneEvents(denied.deps, START, END)).toBeNull();
  });

  test('reads the events of the chosen calendars, with each calendar', async () => {
    const { deps, fake } = dependencies();
    await setPhoneEventsOn(deps, true);
    await saveChosenCalendars(deps, ['work']);

    const result = await loadPhoneEvents(deps, START, END);

    expect(fake.listPhoneEvents).toHaveBeenCalledWith(['work'], START, END);
    expect(result?.events.map((event) => event.title)).toEqual(['Evento work']);
    expect(result?.calendars.get('work')?.title).toBe('Trabalho');
  });

  test('never lists the Pinny calendar itself', async () => {
    const { deps, fake } = dependencies();
    await setPhoneEventsOn(deps, true);
    await deps.preferences.setText('calendarId', 'home');

    await loadPhoneEvents(deps, START, END);

    expect(fake.listPhoneEvents).toHaveBeenCalledWith(['work'], START, END);
  });
});
