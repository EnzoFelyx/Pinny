import type { CalendarSyncDependencies } from '@/features/calendarSync/model/calendarSync';

import { type DataErasureDependencies, eraseAllData } from './dataErasure';

const PHOTO_PATHS = ['photos/a.jpg', 'photos/a-thumb.jpg'];

function build(calls: string[] = []) {
  const track = <T>(name: string, value: T) =>
    jest.fn((..._args: unknown[]) => {
      calls.push(name);
      return Promise.resolve(value);
    });

  const calendar = {
    repository: { clearSynced: track('clearSynced', undefined) },
    calendar: { deleteCalendar: track('deleteCalendar', undefined) },
    preferences: {
      getFlag: jest.fn(() => Promise.resolve(false)),
      setFlag: jest.fn(() => Promise.resolve()),
      getText: jest.fn((): Promise<string | null> => Promise.resolve('cal-1')),
      setText: jest.fn(() => Promise.resolve()),
    },
  };
  const dependencies = {
    data: {
      readAll: jest.fn(),
      listPhotoPaths: track('listPhotoPaths', PHOTO_PATHS),
      deleteAll: track('data.deleteAll', undefined),
    },
    photos: { deleteAll: track('photos.deleteAll', undefined) },
    notifications: {
      listScheduled: jest.fn(() =>
        Promise.resolve([
          { cardId: 'card-1', fingerprint: 'a' },
          { cardId: 'card-2', fingerprint: 'b' },
        ]),
      ),
      cancel: track('cancel', undefined),
    },
    calendar: calendar as unknown as CalendarSyncDependencies,
    liveActivity: { endAll: track('endAll', undefined) },
    clearHistory: jest.fn(() => {
      calls.push('clearHistory');
    }),
  };
  return {
    dependencies: dependencies as unknown as DataErasureDependencies,
    mocks: dependencies,
    calendar,
  };
}

beforeEach(() => {
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('eraseAllData', () => {
  test('cancels every scheduled reminder', async () => {
    const { dependencies, mocks } = build();

    await eraseAllData(dependencies);

    expect(mocks.notifications.cancel).toHaveBeenCalledTimes(2);
    expect(mocks.notifications.cancel).toHaveBeenCalledWith('card-1');
    expect(mocks.notifications.cancel).toHaveBeenCalledWith('card-2');
  });

  test('turns off calendar sync removing the Pinny calendar', async () => {
    const { dependencies, calendar } = build();

    await eraseAllData(dependencies);

    expect(calendar.calendar.deleteCalendar).toHaveBeenCalledWith('cal-1');
    expect(calendar.repository.clearSynced).toHaveBeenCalled();
  });

  test('deletes the photo paths read before the database was emptied', async () => {
    const { dependencies, mocks } = build();

    await eraseAllData(dependencies);

    expect(mocks.photos.deleteAll).toHaveBeenCalledWith(PHOTO_PATHS);
  });

  test('empties the database and the history', async () => {
    const { dependencies, mocks } = build();

    await eraseAllData(dependencies);

    expect(mocks.data.deleteAll).toHaveBeenCalledTimes(1);
    expect(mocks.clearHistory).toHaveBeenCalledTimes(1);
  });

  test('deletes the photo files only after the database is emptied', async () => {
    const calls: string[] = [];
    const { dependencies } = build(calls);

    await eraseAllData(dependencies);

    expect(calls.indexOf('photos.deleteAll')).toBeGreaterThan(calls.indexOf('data.deleteAll'));
  });

  test('reads the photo paths and cancels reminders and calendar before emptying the database', async () => {
    const calls: string[] = [];
    const { dependencies } = build(calls);

    await eraseAllData(dependencies);

    const databaseIndex = calls.indexOf('data.deleteAll');
    expect(calls.indexOf('listPhotoPaths')).toBeLessThan(databaseIndex);
    expect(calls.indexOf('cancel')).toBeLessThan(databaseIndex);
    expect(calls.indexOf('deleteCalendar')).toBeLessThan(databaseIndex);
  });

  test('reports no failures when everything works', async () => {
    const { dependencies } = build();

    expect(await eraseAllData(dependencies)).toEqual({ failed: [] });
  });

  test('works for a user with no reminders, calendar or photos', async () => {
    const { dependencies, mocks, calendar } = build();
    mocks.notifications.listScheduled.mockResolvedValue([]);
    mocks.data.listPhotoPaths.mockResolvedValue([]);
    calendar.preferences.getText.mockResolvedValue(null);

    const result = await eraseAllData(dependencies);

    expect(result).toEqual({ failed: [] });
    expect(mocks.notifications.cancel).not.toHaveBeenCalled();
    expect(calendar.calendar.deleteCalendar).not.toHaveBeenCalled();
    expect(mocks.data.deleteAll).toHaveBeenCalled();
  });

  test('reports a calendar failure and still empties the database and history', async () => {
    const { dependencies, mocks, calendar } = build();
    calendar.calendar.deleteCalendar.mockRejectedValue(new Error('sem acesso'));

    const result = await eraseAllData(dependencies);

    expect(result).toEqual({ failed: ['calendar'] });
    expect(mocks.photos.deleteAll).toHaveBeenCalled();
    expect(mocks.data.deleteAll).toHaveBeenCalled();
    expect(mocks.clearHistory).toHaveBeenCalled();
  });

  test('reports a reminders failure and still empties the database and history', async () => {
    const { dependencies, mocks } = build();
    mocks.notifications.listScheduled.mockRejectedValue(new Error('falhou'));

    const result = await eraseAllData(dependencies);

    expect(result).toEqual({ failed: ['reminders'] });
    expect(mocks.data.deleteAll).toHaveBeenCalled();
    expect(mocks.clearHistory).toHaveBeenCalled();
  });

  test('ends the Live Activity before emptying the database', async () => {
    const calls: string[] = [];
    const { dependencies, mocks } = build(calls);

    await eraseAllData(dependencies);

    expect(mocks.liveActivity.endAll).toHaveBeenCalledTimes(1);
    expect(calls.indexOf('endAll')).toBeLessThan(calls.indexOf('data.deleteAll'));
  });

  test('reports a Live Activity failure and still empties the database and history', async () => {
    const { dependencies, mocks } = build();
    mocks.liveActivity.endAll.mockRejectedValue(new Error('falhou'));

    const result = await eraseAllData(dependencies);

    expect(result).toEqual({ failed: ['liveActivity'] });
    expect(mocks.data.deleteAll).toHaveBeenCalled();
    expect(mocks.clearHistory).toHaveBeenCalled();
    expect(mocks.photos.deleteAll).toHaveBeenCalled();
  });

  test('reports a photos failure and still empties the database and history', async () => {
    const { dependencies, mocks } = build();
    mocks.photos.deleteAll.mockRejectedValue(new Error('falhou'));

    const result = await eraseAllData(dependencies);

    expect(result).toEqual({ failed: ['photos'] });
    expect(mocks.data.deleteAll).toHaveBeenCalled();
    expect(mocks.clearHistory).toHaveBeenCalled();
  });

  test('reports every step that failed', async () => {
    const { dependencies, mocks, calendar } = build();
    mocks.notifications.listScheduled.mockRejectedValue(new Error('a'));
    mocks.liveActivity.endAll.mockRejectedValue(new Error('d'));
    calendar.calendar.deleteCalendar.mockRejectedValue(new Error('b'));
    mocks.photos.deleteAll.mockRejectedValue(new Error('c'));

    const result = await eraseAllData(dependencies);

    expect(result.failed).toEqual(['reminders', 'liveActivity', 'calendar', 'photos']);
    expect(mocks.data.deleteAll).toHaveBeenCalled();
  });
});
