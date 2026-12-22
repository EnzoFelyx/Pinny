import { archiveFolder } from '@/features/folders/model/folderArchive';
import { createTestRepositories, seedBoard, type TestRepositories } from '@/test/testRepositories';

import { createLiveActivityRepository } from './liveActivityRepository';

const DUE = '2026-05-18T10:00:00-03:00';

describe('createLiveActivityRepository.listCandidates', () => {
  let repositories: TestRepositories;

  beforeEach(() => {
    repositories = createTestRepositories();
  });

  function listCandidates() {
    return createLiveActivityRepository(repositories.database).listCandidates();
  }

  test('returns an empty list for a user with no data', async () => {
    expect(await listCandidates()).toEqual([]);
  });

  test('returns an empty list when no card has a deadline', async () => {
    const { todo } = await seedBoard(repositories);
    await repositories.cards.create({ columnId: todo.id, title: 'Sem prazo' });

    expect(await listCandidates()).toEqual([]);
  });

  test('returns the card with its column title and an empty checklist as 0 of 0', async () => {
    const { todo } = await seedBoard(repositories);
    const card = await repositories.cards.create({
      columnId: todo.id,
      title: 'Enviar proposta',
      dueAt: DUE,
    });

    expect(await listCandidates()).toEqual([
      {
        cardId: card.id,
        title: 'Enviar proposta',
        dueAt: card.dueAt,
        completedAt: null,
        columnTitle: 'Pendentes',
        checklistDone: 0,
        checklistTotal: 0,
      },
    ]);
  });

  test('counts the done and total checklist items of each card separately', async () => {
    const { todo } = await seedBoard(repositories);
    const withChecklist = await repositories.cards.create({
      columnId: todo.id,
      title: 'Com checklist',
      dueAt: DUE,
    });
    const without = await repositories.cards.create({
      columnId: todo.id,
      title: 'Sem checklist',
      dueAt: DUE,
    });
    const first = await repositories.checklist.add(withChecklist.id, 'a');
    await repositories.checklist.add(withChecklist.id, 'b');
    await repositories.checklist.add(withChecklist.id, 'c');
    await repositories.checklist.setDone(first.id, true);

    const candidates = await listCandidates();

    const byId = new Map(candidates.map((item) => [item.cardId, item]));
    expect(byId.get(withChecklist.id)).toMatchObject({ checklistDone: 1, checklistTotal: 3 });
    expect(byId.get(without.id)).toMatchObject({ checklistDone: 0, checklistTotal: 0 });
  });

  test('includes completed cards, since the plan decides what to do with them', async () => {
    const { todo } = await seedBoard(repositories);
    const card = await repositories.cards.create({ columnId: todo.id, title: 'Feito', dueAt: DUE });
    await repositories.cards.update(card.id, { completedAt: '2026-05-18T07:00:00.000Z' });

    const [candidate] = await listCandidates();

    expect(candidate?.cardId).toBe(card.id);
    expect(candidate?.completedAt).toBe('2026-05-18T07:00:00.000Z');
  });

  test('leaves out archived cards', async () => {
    const { todo } = await seedBoard(repositories);
    const card = await repositories.cards.create({
      columnId: todo.id,
      title: 'Arquivado',
      dueAt: DUE,
    });
    await repositories.cards.update(card.id, { archivedAt: '2026-05-18T07:00:00.000Z' });

    expect(await listCandidates()).toEqual([]);
  });

  test('leaves out cards of archived folders', async () => {
    const { todo, folder } = await seedBoard(repositories);
    await repositories.cards.create({ columnId: todo.id, title: 'Na pasta', dueAt: DUE });
    await archiveFolder(folder.id, repositories.folders);

    expect(await listCandidates()).toEqual([]);
  });

  test('keeps the cards of other folders when one folder is archived', async () => {
    const archived = await seedBoard(repositories);
    await repositories.cards.create({ columnId: archived.todo.id, title: 'Some', dueAt: DUE });
    await archiveFolder(archived.folder.id, repositories.folders);
    const otherFolder = await repositories.folders.create({ title: 'Trabalho' });
    const otherBoard = await repositories.boards.create(otherFolder.id, 'Projetos');
    const otherColumn = await repositories.columns.create(otherBoard.id, 'Fazendo');
    const kept = await repositories.cards.create({
      columnId: otherColumn.id,
      title: 'Fica',
      dueAt: DUE,
    });

    const candidates = await listCandidates();

    expect(candidates.map((item) => item.cardId)).toEqual([kept.id]);
    expect(candidates[0]?.columnTitle).toBe('Fazendo');
  });
});
