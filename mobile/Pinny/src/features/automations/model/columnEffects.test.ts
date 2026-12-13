import { moveCards } from '@/features/board/model/cardBatch';
import { moveCardWithHistory } from '@/features/board/model/cardMove';
import { applyUndo } from '@/features/history/model/applyUndo';
import { historyStore } from '@/features/history/model/historyStore';
import {
  createTestRepositories,
  seedBoard,
  seedCards,
  type TestRepositories,
} from '@/test/testRepositories';

let repositories: TestRepositories;
let todoId: string;
let doneId: string;

beforeEach(async () => {
  repositories = createTestRepositories();
  const seed = await seedBoard(repositories);
  todoId = seed.todo.id;
  doneId = seed.done.id;
});

async function seedCardWithSteps(): Promise<string> {
  const [cardId] = await seedCards(repositories, todoId, ['Estudar']);
  await repositories.checklist.add(cardId!, 'Ler');
  await repositories.checklist.add(cardId!, 'Resumir');
  return cardId!;
}

async function stepsDone(cardId: string): Promise<boolean[]> {
  return (await repositories.checklist.listByCard(cardId)).map((item) => item.isDone);
}

async function turnOnRules(): Promise<void> {
  await repositories.automations.setDone(doneId, true);
  await repositories.automations.setAutoCheckChecklist(doneId, true);
}

describe('moving into a done column', () => {
  test('completes the card and checks the whole checklist', async () => {
    await turnOnRules();
    const cardId = await seedCardWithSteps();

    const effects = await repositories.cards.move(cardId, doneId, {});

    expect((await repositories.cards.getById(cardId))?.completedAt).not.toBeNull();
    expect(await stepsDone(cardId)).toEqual([true, true]);
    expect(effects.checkedItemIds).toHaveLength(2);
    expect(effects.previousCompletedAt).toBeNull();
  });

  test('without the checklist rule, only completes the card', async () => {
    await repositories.automations.setDone(doneId, true);
    const cardId = await seedCardWithSteps();

    await repositories.cards.move(cardId, doneId, {});

    expect((await repositories.cards.getById(cardId))?.completedAt).not.toBeNull();
    expect(await stepsDone(cardId)).toEqual([false, false]);
  });

  test('moving out of the done column makes the card pending again', async () => {
    await repositories.automations.setDone(doneId, true);
    const [cardId] = await seedCards(repositories, doneId, ['Feito']);

    await repositories.cards.move(cardId!, todoId, {});

    expect((await repositories.cards.getById(cardId!))?.completedAt).toBeNull();
  });

  test('moving inside the same column changes nothing', async () => {
    await turnOnRules();
    const [first, second] = await seedCards(repositories, doneId, ['A', 'B']);
    await repositories.checklist.add(first!, 'Passo');

    const effects = await repositories.cards.move(first!, doneId, { previousId: second });

    expect(effects).toEqual({ checkedItemIds: [] });
    expect(await stepsDone(first!)).toEqual([false]);
  });

  test('a card created in a done column is born completed', async () => {
    await repositories.automations.setDone(doneId, true);

    const card = await repositories.cards.create({ columnId: doneId, title: 'Já feito' });

    expect(card.completedAt).not.toBeNull();
  });
});

describe('undo', () => {
  test('one undo brings back the column, the completion and the unchecked steps; redo does it again', async () => {
    await turnOnRules();
    const cardId = await seedCardWithSteps();
    const card = await repositories.cards.getById(cardId);

    await moveCardWithHistory(
      cardId,
      doneId,
      {},
      { columnId: todoId, position: card!.position },
      'Movimento',
      repositories.cards,
    );
    await historyStore.undoLast(repositories);
    const afterUndo = await repositories.cards.getById(cardId);
    const stepsAfterUndo = await stepsDone(cardId);
    await historyStore.redoLast(repositories);

    expect(afterUndo).toMatchObject({ columnId: todoId, completedAt: null });
    expect(stepsAfterUndo).toEqual([false, false]);
    expect(await repositories.cards.getById(cardId)).toMatchObject({ columnId: doneId });
    expect((await repositories.cards.getById(cardId))?.completedAt).not.toBeNull();
    expect(await stepsDone(cardId)).toEqual([true, true]);
  });

  test('the batch move undoes the automations of every card', async () => {
    await turnOnRules();
    const first = await seedCardWithSteps();
    const [second] = await seedCards(repositories, todoId, ['Outro']);

    const undo = await moveCards(
      [first, second!],
      { columnId: doneId, toBoardId: null },
      repositories,
    );
    await applyUndo(undo, repositories);

    expect((await repositories.cards.getById(first))?.completedAt).toBeNull();
    expect((await repositories.cards.getById(second!))?.completedAt).toBeNull();
    expect(await stepsDone(first)).toEqual([false, false]);
  });
});
