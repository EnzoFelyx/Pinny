import { useDataSync } from '@/hooks/useDataSync';

import { syncCalendar } from '../model/calendarSync';
import { calendarSyncDependencies } from '../model/calendarSyncDependencies';

const syncNow = () => syncCalendar(calendarSyncDependencies);

// Mantém o calendário "Pinny" do iPhone igual aos prazos do banco: ao abrir o app, ao voltar do
// segundo plano e a cada mudança no banco (inclusive ligar a sincronização).
export function useCalendarSync(): void {
  useDataSync(syncNow, 'Falha ao atualizar o calendário do iPhone.');
}
