import type { PhoneEventsResult } from '@/features/calendarSync/model/phoneEvents';

import { eventDotColors, groupEventsByDay } from './phoneEventItems';

const range = { start: new Date(2026, 4, 17), end: new Date(2026, 4, 24) };

function result(events: PhoneEventsResult['events']): PhoneEventsResult {
  return {
    events,
    calendars: new Map([
      ['home', { id: 'home', title: 'Casa', color: '#3366FF', isSuggested: true }],
      ['work', { id: 'work', title: 'Trabalho', color: '#FF9900', isSuggested: true }],
    ]),
  };
}

describe('groupEventsByDay', () => {
  test('puts all-day events first, then by time, with the calendar name', () => {
    const groups = groupEventsByDay(
      result([
        {
          id: 'meeting',
          calendarId: 'work',
          title: 'Reunião',
          startDate: new Date(2026, 4, 18, 14).toISOString(),
          endDate: new Date(2026, 4, 18, 15).toISOString(),
          isAllDay: false,
        },
        {
          id: 'birthday',
          calendarId: 'home',
          title: 'Aniversário da Ana',
          startDate: new Date(2026, 4, 18).toISOString(),
          endDate: new Date(2026, 4, 19).toISOString(),
          isAllDay: true,
        },
      ]),
      range,
    );

    const day = groups.get('2026-05-18') ?? [];
    expect(day.map((item) => [item.timeText, item.title, item.calendarTitle])).toEqual([
      ['Dia todo', 'Aniversário da Ana', 'Casa'],
      ['14h', 'Reunião', 'Trabalho'],
    ]);
    expect(day[1]?.accessibilityLabel).toBe('Evento Reunião, às 14:00, calendário Trabalho');
    expect(eventDotColors(day)).toEqual(['#3366FF', '#FF9900']);
  });

  test('an all-day event of several days shows up on each of them', () => {
    const groups = groupEventsByDay(
      result([
        {
          id: 'trip',
          calendarId: 'home',
          title: 'Viagem',
          startDate: new Date(2026, 4, 19).toISOString(),
          endDate: new Date(2026, 4, 22).toISOString(),
          isAllDay: true,
        },
      ]),
      range,
    );

    expect([...groups.keys()]).toEqual(['2026-05-19', '2026-05-20', '2026-05-21']);
  });

  test('without phone events there is nothing to group', () => {
    expect(groupEventsByDay(null, range).size).toBe(0);
  });
});
