import { undoEnterEffects } from '@/features/automations/model/columnEffects';
import { type CardRepository, cardRepository } from '@/features/card/model/cardRepository';
import type { UndoOperation } from '@/features/history/model/actionHistory';
import { historyStore } from '@/features/history/model/historyStore';
import type { Placement } from '@/utils/position';

// Onde o cartão estava antes de mover: é para lá que o "Desfazer" o devolve.
export interface CardOrigin {
  columnId: string;
  position: number;
}

// Grava o movimento (só o cartão, na mesma coluna ou em outra) e o registra no histórico. Usado
// pelo arraste do quadro e pela folha "Mover para...". O que as automações da coluna de destino
// mudaram (conclusão, checklist) volta junto no mesmo "Desfazer".
export async function moveCardWithHistory(
  cardId: string,
  toColumnId: string,
  placement: Placement,
  origin: CardOrigin,
  description: string,
  cards: CardRepository = cardRepository,
): Promise<void> {
  const effects = await cards.move(cardId, toColumnId, placement);
  const move: UndoOperation = {
    kind: 'moveCard',
    cardId,
    columnId: origin.columnId,
    position: origin.position,
  };
  const automation = undoEnterEffects(cardId, effects);
  historyStore.record(
    description,
    automation.length === 0 ? move : { kind: 'sequence', operations: [move, ...automation] },
  );
}
