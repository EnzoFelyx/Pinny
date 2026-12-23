import type { CalendarAccess, CalendarService, PhoneCalendar, PhoneEvent } from './calendarService';

export type { CalendarAccess, CalendarService, PhoneCalendar, PhoneEvent };

// Na web não há calendário do aparelho: os interruptores somem (*.web.tsx) e nada é sincronizado.
export const calendarService: CalendarService = {
  getAccess: () => Promise.resolve('denied'),
  requestAccess: () => Promise.resolve(false),
  ensureCalendar: () => Promise.reject(new Error('Sem calendário na web.')),
  createEvent: () => Promise.reject(new Error('Sem calendário na web.')),
  updateEvent: () => Promise.resolve(false),
  deleteEvent: () => Promise.resolve(),
  deleteCalendar: () => Promise.resolve(),
  openSettings: () => Promise.resolve(),
  listPhoneCalendars: () => Promise.resolve([]),
  listPhoneEvents: () => Promise.resolve([]),
  openPhoneEvent: () => Promise.resolve(),
};
