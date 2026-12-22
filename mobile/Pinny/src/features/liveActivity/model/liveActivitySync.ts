import { planLiveActivity } from './liveActivityPlan';
import type { LiveActivityRepository } from './liveActivityRepository';
import type { LiveActivityService } from './liveActivityService';

export interface LiveActivitySyncDependencies {
  cards: LiveActivityRepository;
  activities: LiveActivityService;
}

// Deixa a Live Activity igual ao cartão com prazo próximo: inicia quando há um, atualiza quando o
// cartão mudou e encerra quando ele foi concluído, apagado, arquivado, ficou sem prazo ou o prazo
// deixou de ser "próximo". Só uma Live Activity por vez. Sem as Atividades ao Vivo, não faz nada.
export async function syncLiveActivity(
  { cards, activities }: LiveActivitySyncDependencies,
  now: Date,
): Promise<void> {
  if (!(await activities.isAvailable())) return;

  const [content, running] = await Promise.all([
    cards.listCandidates().then((candidates) => planLiveActivity(candidates, now)),
    activities.listCardIds(),
  ]);

  if (!content) {
    if (running.length > 0) await activities.endAll();
    return;
  }
  if (running.length === 1 && running[0] === content.cardId) {
    await activities.update(content);
    return;
  }
  if (running.length > 0) await activities.endAll();
  await activities.start(content);
}
