import { useCalendarSync } from '../viewmodel/useCalendarSync';

// Sem interface própria: mantém o calendário "Pinny" do iPhone em dia. Montado uma vez, no layout
// raiz.
export function CalendarSyncListener() {
  useCalendarSync();
  return null;
}
