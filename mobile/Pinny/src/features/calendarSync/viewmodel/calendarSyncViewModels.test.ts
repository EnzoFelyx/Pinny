import { act, renderHook, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';

import { preferencesRepository } from '@/features/settings/model/preferencesRepository';
import { openRoute } from '@/navigation/openRoute';
import { emitDataChange } from '@/test/dataChanges';

import { calendarService } from '../model/calendarService';
import { useAgendaViewModel } from '@/features/calendar/viewmodel/useAgendaViewModel';

import { useCalendarPermissionViewModel } from './useCalendarPermissionViewModel';
import { useCalendarSyncToggle } from './useCalendarSyncToggle';
import { usePhoneCalendarsViewModel } from './usePhoneCalendarsViewModel';
import { usePhoneEventsToggle } from './usePhoneEventsToggle';

jest.mock('@/navigation/openRoute', () => ({ openRoute: jest.fn() }));
jest.mock('../model/calendarService', () => ({
  calendarService: {
    getAccess: jest.fn(),
    requestAccess: jest.fn(),
    ensureCalendar: jest.fn(),
    createEvent: jest.fn(),
    updateEvent: jest.fn(),
    deleteEvent: jest.fn(),
    deleteCalendar: jest.fn(() => Promise.resolve()),
    openSettings: jest.fn(() => Promise.resolve()),
    listPhoneCalendars: jest.fn(() => Promise.resolve([])),
    listPhoneEvents: jest.fn(() => Promise.resolve([])),
    openPhoneEvent: jest.fn(() => Promise.resolve()),
  },
}));

const service = jest.mocked(calendarService);

const phoneCalendars = [
  { id: 'home', title: 'Casa', color: '#3366FF', isSuggested: true },
  { id: 'holidays', title: 'Feriados', color: '#33AA33', isSuggested: false },
];

beforeEach(async () => {
  jest.clearAllMocks();
  await preferencesRepository.setFlag('calendarSync', false);
  await preferencesRepository.setFlag('phoneEvents', false);
  await preferencesRepository.setText('calendarId', null);
  await preferencesRepository.setText('phoneCalendarIds', null);
  service.listPhoneCalendars.mockResolvedValue(phoneCalendars);
});

async function renderToggle() {
  const hook = await renderHook(() => useCalendarSyncToggle());
  await waitFor(() => expect(service.getAccess).toHaveBeenCalled());
  return hook;
}

describe('useCalendarSyncToggle', () => {
  test('starts off; turning on with access already given turns the sync on', async () => {
    service.getAccess.mockResolvedValue('granted');
    const { result } = await renderToggle();
    expect(result.current.value).toBe(false);

    await act(() => result.current.change(true));
    await act(async () => emitDataChange());

    expect(await preferencesRepository.getFlag('calendarSync')).toBe(true);
    await waitFor(() => expect(result.current.value).toBe(true));
  });

  test('the first time, opens the sheet that explains the calendar before asking', async () => {
    service.getAccess.mockResolvedValue('undetermined');
    const { result } = await renderToggle();

    await act(() => result.current.change(true));

    expect(openRoute).toHaveBeenCalledWith({
      pathname: '/permissions/calendar',
      params: { purpose: 'sync' },
    });
    expect(await preferencesRepository.getFlag('calendarSync')).toBe(false);
  });

  test('with the calendar denied, offers to open Settings', async () => {
    service.getAccess.mockResolvedValue('denied');
    const { result } = await renderToggle();

    await act(() => result.current.change(true));
    expect(result.current.alert?.title).toBe('Calendário desligado para o Pinny');
    await act(async () => result.current.confirmAlert());

    expect(service.openSettings).toHaveBeenCalled();
    expect(result.current.alert).toBeNull();
  });

  test('turning off asks, and can keep the events or delete the Pinny calendar', async () => {
    service.getAccess.mockResolvedValue('granted');
    await preferencesRepository.setFlag('calendarSync', true);
    await preferencesRepository.setText('calendarId', 'pinny');
    const { result } = await renderToggle();
    await waitFor(() => expect(result.current.value).toBe(true));

    await act(() => result.current.change(false));
    expect(result.current.alert?.secondaryLabel).toBe('Manter os eventos');
    await act(async () => result.current.keepEvents());
    expect(service.deleteCalendar).not.toHaveBeenCalled();
    expect(await preferencesRepository.getFlag('calendarSync')).toBe(false);

    await act(() => result.current.change(false));
    await act(async () => result.current.confirmAlert());
    await waitFor(() => expect(service.deleteCalendar).toHaveBeenCalledWith('pinny'));
  });
});

describe('useCalendarPermissionViewModel', () => {
  test('"Continuar" asks the system and, allowed, turns the sync on', async () => {
    service.requestAccess.mockResolvedValue(true);
    const { result } = await renderHook(() => useCalendarPermissionViewModel());

    await act(() => result.current.allow());

    expect(await preferencesRepository.getFlag('calendarSync')).toBe(true);
    expect(router.back).toHaveBeenCalled();
  });

  test('denied in the system prompt, the sync stays off', async () => {
    service.requestAccess.mockResolvedValue(false);
    const { result } = await renderHook(() => useCalendarPermissionViewModel());

    await act(() => result.current.allow());

    expect(await preferencesRepository.getFlag('calendarSync')).toBe(false);
  });
});

describe('usePhoneEventsToggle', () => {
  test('the first time, opens the explaining sheet for the events', async () => {
    service.getAccess.mockResolvedValue('undetermined');
    const { result } = await renderHook(() => usePhoneEventsToggle());
    await waitFor(() => expect(service.getAccess).toHaveBeenCalled());

    await act(() => result.current.change(true));

    expect(openRoute).toHaveBeenCalledWith({
      pathname: '/permissions/calendar',
      params: { purpose: 'events' },
    });
  });

  test('on, it shows how many calendars are in the Agenda and opens the choice', async () => {
    service.getAccess.mockResolvedValue('granted');
    const { result } = await renderHook(() => usePhoneEventsToggle());
    await waitFor(() => expect(service.getAccess).toHaveBeenCalled());

    await act(() => result.current.change(true));
    await act(async () => emitDataChange());

    await waitFor(() => expect(result.current.calendars?.value).toBe('1 de 2'));
    await act(async () => result.current.openCalendars());
    expect(openRoute).toHaveBeenCalledWith({ pathname: '/agenda/calendars' });
  });
});

describe('usePhoneCalendarsViewModel', () => {
  test('starts with the suggested calendars and saves each tap', async () => {
    const { result } = await renderHook(() => usePhoneCalendarsViewModel());
    await waitFor(() => expect(result.current.calendars).toHaveLength(2));
    expect(result.current.calendars.map((item) => item.isChosen)).toEqual([true, false]);

    await act(async () => result.current.toggle('holidays'));

    expect(await preferencesRepository.getText('phoneCalendarIds')).toBe(
      JSON.stringify(['home', 'holidays']),
    );
  });
});

describe('useCalendarPermissionViewModel for the events', () => {
  test('allowed, turns on "Mostrar eventos do celular" (not the sync)', async () => {
    service.requestAccess.mockResolvedValue(true);
    const { result } = await renderHook(() => useCalendarPermissionViewModel('events'));

    await act(() => result.current.allow());

    expect(await preferencesRepository.getFlag('phoneEvents')).toBe(true);
    expect(await preferencesRepository.getFlag('calendarSync')).toBe(false);
  });
});

describe('Agenda with the phone events', () => {
  test('lists the events of the day with the cards and opens one in the system', async () => {
    service.getAccess.mockResolvedValue('granted');
    await preferencesRepository.setFlag('phoneEvents', true);
    const start = new Date();
    start.setHours(9, 0, 0, 0);
    service.listPhoneEvents.mockResolvedValue([
      {
        id: 'dentist',
        calendarId: 'home',
        title: 'Dentista',
        startDate: start.toISOString(),
        endDate: new Date(start.getTime() + 3600000).toISOString(),
        isAllDay: false,
      },
    ]);

    const { result } = await renderHook(() => useAgendaViewModel());

    await waitFor(() =>
      expect(result.current.dayItems.some((entry) => entry.kind === 'event')).toBe(true),
    );
    const today = result.current.monthWeeks.flat().find((cell) => cell.isToday);
    expect(today?.eventColors).toEqual(['#3366FF']);
    const event = result.current.dayItems.find((entry) => entry.kind === 'event');
    if (event?.kind === 'event') await act(async () => result.current.openEvent(event.item));
    expect(service.openPhoneEvent).toHaveBeenCalledWith('dentist', start.toISOString());
  });
});
