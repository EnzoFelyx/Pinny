import { eq } from 'drizzle-orm';

import { folders } from '@/db/schema';
import {
  createTestRepositories,
  seedBoard,
  seedCards,
  type TestRepositories,
} from '@/test/testRepositories';

let repositories: TestRepositories;
let folderId: string;
let todoId: string;
let doneId: string;

const NOW = new Date('2026-12-12T12:00:00.000Z');
const EIGHT_DAYS_AGO = '2026-12-04T12:00:00.000Z';
const TWO_DAYS_AGO = '2026-12-10T12:00:00.000Z';

beforeEach(async () => {
  repositories = createTestRepositories();
  const seed = await seedBoard(repositories);
  folderId = seed.folder.id;
  todoId = seed.todo.id;
  doneId = seed.done.id;
});

async function completedAtOf(cardId: string): Promise<string | null | undefined> {
  return (await repositories.cards.getById(cardId))?.completedAt;
}

describe('setDone', () => {
  test('cards already in the column become completed, and stop being when it is turned off', async () => {
    const [cardId] = await seedCards(repositories, doneId, ['Feito']);

    await repositories.automations.setDone(doneId, true);
    const afterOn = await completedAtOf(cardId!);
    await repositories.automations.setDone(doneId, false);

    expect(afterOn).not.toBeNull();
    expect(await completedAtOf(cardId!)).toBeNull();
    expect((await repositories.columns.getById(doneId))?.isDone).toBe(false);
  });

  test('does not touch the cards of other columns', async () => {
    const [cardId] = await seedCards(repositories, todoId, ['Pendente']);

    await repositories.automations.setDone(doneId, true);

    expect(await completedAtOf(cardId!)).toBeNull();
  });
});

describe('setArchiveAfterDays', () => {
  test('saves the days and turns the rule off with null', async () => {
    await repositories.automations.setArchiveAfterDays(doneId, 10);
    const saved = (await repositories.columns.getById(doneId))?.archiveAfterDays;
    await repositories.automations.setArchiveAfterDays(doneId, null);

    expect(saved).toBe(10);
    expect((await repositories.columns.getById(doneId))?.archiveAfterDays).toBeNull();
  });

  test('rejects a number of days out of range', async () => {
    await expect(repositories.automations.setArchiveAfterDays(doneId, 31)).rejects.toThrow();
  });
});

describe('archiveExpired', () => {
  async function seedCompleted(completedAt: string, columnId = doneId): Promise<string> {
    const [cardId] = await seedCards(repositories, columnId, ['Cartão']);
    await repositories.cards.update(cardId!, { completedAt });
    return cardId!;
  }

  test('archives the completed cards past the days of the rule', async () => {
    await repositories.automations.setDone(doneId, true);
    await repositories.automations.setArchiveAfterDays(doneId, 7);
    const old = await seedCompleted(EIGHT_DAYS_AGO);
    const recent = await seedCompleted(TWO_DAYS_AGO);

    const archived = await repositories.automations.archiveExpired(NOW);

    expect(archived).toBe(1);
    expect((await repositories.cards.getById(old))?.archivedAt).toBe(NOW.toISOString());
    expect((await repositories.cards.getById(recent))?.archivedAt).toBeNull();
  });

  test('does nothing without the rule or outside a done column', async () => {
    await repositories.automations.setArchiveAfterDays(todoId, 7);
    const inTodo = await seedCompleted(EIGHT_DAYS_AGO, todoId);
    const inDone = await seedCompleted(EIGHT_DAYS_AGO);

    expect(await repositories.automations.archiveExpired(NOW)).toBe(0);
    expect((await repositories.cards.getById(inTodo))?.archivedAt).toBeNull();
    expect((await repositories.cards.getById(inDone))?.archivedAt).toBeNull();
  });

  test('does not move the folder up on the Home screen', async () => {
    await repositories.automations.setDone(doneId, true);
    await repositories.automations.setArchiveAfterDays(doneId, 7);
    await seedCompleted(EIGHT_DAYS_AGO);
    const mark = '2026-01-01T00:00:00.000Z';
    repositories.database
      .update(folders)
      .set({ activityAt: mark })
      .where(eq(folders.id, folderId))
      .run();

    await repositories.automations.archiveExpired(NOW);

    const folder = repositories.database
      .select()
      .from(folders)
      .where(eq(folders.id, folderId))
      .get();
    expect(folder?.activityAt).toBe(mark);
  });
});
