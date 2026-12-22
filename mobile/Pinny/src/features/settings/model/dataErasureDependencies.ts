import { calendarSyncDependencies } from '@/features/calendarSync/model/calendarSyncDependencies';
import { historyStore } from '@/features/history/model/historyStore';
import { liveActivityService } from '@/features/liveActivity/model/liveActivityService';
import { notificationService } from '@/features/reminders/model/notificationService';

import type { DataErasureDependencies } from './dataErasure';
import { dataRepository } from './dataRepository';
import { photoFileEraser } from './fileServices';

// As peças de verdade do "Apagar todos os meus dados" (os testes montam as suas).
export const dataErasureDependencies: DataErasureDependencies = {
  data: dataRepository,
  photos: photoFileEraser,
  notifications: notificationService,
  calendar: calendarSyncDependencies,
  liveActivity: liveActivityService,
  clearHistory: () => historyStore.clear(),
};
