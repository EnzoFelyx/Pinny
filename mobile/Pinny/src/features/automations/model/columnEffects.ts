import { and, eq, inArray } from 'drizzle-orm';

import { checklistItems, columns, cards } from '@/db/schema';
import type { Transaction } from '@/features/card/model/cardSnapshots';
import type { UndoOperation } from '@/features/history/model/actionHistory';

import { checksChecklistOnEnter, completedAtOnEnter, NO_AUTOMATION } from './columnAutomation';

// O que as automações mudaram quando o cartão entrou numa coluna: o bastante para o "Desfazer"
// voltar tudo junto com o movimento.
export interface EnterEffects {
  // Conclusão de antes (undefined = não mudou).
  previousCompletedAt?: string | null;
  // Passos do checklist marcados pela regra (estavam desmarcados).
  checkedItemIds: string[];
}

export const NO_EFFECTS: EnterEffects = { checkedItemIds: [] };

// Aplica, dentro da transação do movimento, as automações da coluna de destino: a conclusão e o
// checklist. Chamado só quando o cartão troca de coluna.
export function applyEnterEffects(
  tx: Transaction,
  cardId: string,
  currentCompletedAt: string | null,
  toColumnId: string,
  nowIso: string,
): EnterEffects {
  const target =
    tx
      .select({
        isDone: columns.isDone,
        autoCheckChecklist: columns.autoCheckChecklist,
        archiveAfterDays: columns.archiveAfterDays,
      })
      .from(columns)
      .where(eq(columns.id, toColumnId))
      .get() ?? NO_AUTOMATION;

  const completedAt = completedAtOnEnter(currentCompletedAt, target, nowIso);
  const completionChanged = completedAt !== currentCompletedAt;
  if (completionChanged) {
    tx.update(cards).set({ completedAt }).where(eq(cards.id, cardId)).run();
  }
  const effects: EnterEffects = completionChanged
    ? { previousCompletedAt: currentCompletedAt, checkedItemIds: [] }
    : NO_EFFECTS;
  if (!checksChecklistOnEnter(target)) return effects;

  const pending = tx
    .select({ id: checklistItems.id })
    .from(checklistItems)
    .where(and(eq(checklistItems.cardId, cardId), eq(checklistItems.isDone, false)))
    .all()
    .map((item) => item.id);
  if (pending.length > 0) {
    tx.update(checklistItems)
      .set({ isDone: true, updatedAt: nowIso })
      .where(inArray(checklistItems.id, pending))
      .run();
  }
  return { ...effects, checkedItemIds: pending };
}

// As operações que desfazem as automações de um movimento (entram no histórico junto com ele).
export function undoEnterEffects(cardId: string, effects: EnterEffects): UndoOperation[] {
  const operations: UndoOperation[] = effects.checkedItemIds.map((itemId) => ({
    kind: 'setChecklistItemDone',
    itemId,
    isDone: false,
  }));
  if (effects.previousCompletedAt !== undefined) {
    operations.push({
      kind: 'updateCard',
      cardId,
      previous: { completedAt: effects.previousCompletedAt },
    });
  }
  return operations;
}
