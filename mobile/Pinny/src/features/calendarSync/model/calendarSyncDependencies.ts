import { preferencesRepository } from '@/features/settings/model/preferencesRepository';

import { calendarService } from './calendarService';
import type { CalendarSyncDependencies } from './calendarSync';
import { calendarSyncRepository } from './calendarSyncRepository';

// As peças de verdade da sincronização (os testes montam as suas).
export const calendarSyncDependencies: CalendarSyncDependencies = {
  repository: calendarSyncRepository,
  calendar: calendarService,
  preferences: preferencesRepository,
};
