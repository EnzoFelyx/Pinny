import { useDataSync } from '@/hooks/useDataSync';

import { liveActivityRepository } from '../model/liveActivityRepository';
import { liveActivityService } from '../model/liveActivityService';
import { syncLiveActivity } from '../model/liveActivitySync';

const dependencies = { cards: liveActivityRepository, activities: liveActivityService };
const syncNow = () => syncLiveActivity(dependencies, new Date());

// Mantém a Live Activity da tela bloqueada igual ao cartão com prazo próximo: ao abrir o app, ao
// voltar do segundo plano e a cada mudança no banco.
export function useLiveActivitySync(): void {
  useDataSync(syncNow, 'Falha ao atualizar a Live Activity.');
}
