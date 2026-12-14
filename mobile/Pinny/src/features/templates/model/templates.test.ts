import { applyUndo } from '@/features/history/model/applyUndo';
import { CorruptedDataError } from '@/db/validation';
import { templates } from '@/db/schema';
import { NO_AUTOMATION } from '@/features/automations/model/columnAutomation';
import { createTestRepositories, seedBoard, type TestRepositories } from '@/test/testRepositories';

import { findReadyTemplate, READY_TEMPLATES } from './readyTemplates';
import { isTemplateNameTaken } from './templateNames';
import { countBoardCards, createBoardFromTemplate, saveBoardAsTemplate } from './templateBoards';
import { templateParamsSchema } from './templateParams';

let repositories: TestRepositories;

beforeEach(() => {
  repositories = createTestRepositories();
});

async function columnTitles(boardId: string): Promise<string[]> {
  return (await repositories.columns.listByBoard(boardId)).map((column) => column.title);
}

describe('ready templates', () => {
  test('come in the screen order with columns for every template', () => {
    expect(READY_TEMPLATES.map((template) => template.title)).toEqual([
      'Estudos',
      'Tarefas da semana',
      'Projeto pessoal',
      'Viagem',
    ]);
    expect(READY_TEMPLATES.every((template) => template.content.columns.length > 0)).toBe(true);
  });

  test('finds a ready template by id and ignores unknown ids', () => {
    expect(findReadyTemplate('viagem')?.title).toBe('Viagem');
    expect(findReadyTemplate('missing')).toBeNull();
  });
});

describe('createBoardFromTemplate', () => {
  test('creates the columns and the sample cards of a ready template in order', async () => {
    const folder = await repositories.folders.create({ title: 'Pessoal' });
    const travel = findReadyTemplate('viagem')!;

    const board = await createBoardFromTemplate(folder.id, 'Férias', travel.content, repositories);

    expect(board.title).toBe('Férias');
    expect(await columnTitles(board.id)).toEqual(['Antes', 'Durante', 'Depois']);
    const [before] = await repositories.columns.listByBoard(board.id);
    const cards = await repositories.cards.listByColumn(before!.id);
    expect(cards.map((card) => card.title)).toEqual(['Reservar hotel', 'Fazer as malas']);
  });

  test('creates the labels of a saved template', async () => {
    const folder = await repositories.folders.create({ title: 'Pessoal' });

    const board = await createBoardFromTemplate(
      folder.id,
      'Sprint',
      {
        columns: [{ title: 'A fazer', cards: [], ...NO_AUTOMATION }],
        labels: [{ name: 'Design', color: 'mint' }],
      },
      repositories,
    );

    const labels = await repositories.labels.listByBoard(board.id);
    expect(labels.map((label) => [label.name, label.color])).toEqual([['Design', 'mint']]);
  });
});

describe('saveBoardAsTemplate', () => {
  test('without "include cards", keeps only the columns and labels of the board', async () => {
    const { board, todo } = await seedBoard(repositories);
    await repositories.cards.create({ columnId: todo.id, title: 'Mercado' });
    await repositories.labels.create(board.id, { name: 'Casa', color: 'peach' });

    const template = await saveBoardAsTemplate(
      board.id,
      'Minha semana',
      { includeCards: false },
      repositories,
    );

    expect(template?.content).toEqual({
      columns: [
        { title: 'Pendentes', cards: [], ...NO_AUTOMATION },
        { title: 'Concluídas', cards: [], ...NO_AUTOMATION },
      ],
      labels: [{ name: 'Casa', color: 'peach' }],
    });
    expect((await repositories.templates.list()).map((saved) => saved.title)).toEqual([
      'Minha semana',
    ]);
  });

  test('does not save a board without columns', async () => {
    const folder = await repositories.folders.create({ title: 'Pessoal' });
    const board = await repositories.boards.create(folder.id, 'Vazio');

    expect(
      await saveBoardAsTemplate(board.id, 'Vazio', { includeCards: true }, repositories),
    ).toBeNull();
  });

  test('with "include cards", keeps the active cards without deadline nor checked steps', async () => {
    const { board, todo } = await seedBoard(repositories);
    const label = await repositories.labels.create(board.id, { name: 'Casa', color: 'peach' });
    const card = await repositories.cards.create({
      columnId: todo.id,
      title: 'Mercado',
      description: 'Lista da semana',
      priority: 'high',
      dueAt: new Date(2026, 4, 18, 10).toISOString(),
    });
    await repositories.labels.setForCard(card.id, [label.id]);
    const step = await repositories.checklist.add(card.id, 'Frutas');
    await repositories.checklist.setDone(step.id, true);
    const archived = await repositories.cards.create({ columnId: todo.id, title: 'Antigo' });
    await repositories.cards.update(archived.id, { archivedAt: new Date().toISOString() });

    const template = await saveBoardAsTemplate(
      board.id,
      'Compras',
      { includeCards: true },
      repositories,
    );

    expect(template?.content.columns[0]?.cards).toEqual([
      {
        title: 'Mercado',
        description: 'Lista da semana',
        priority: 'high',
        labels: ['Casa'],
        checklist: ['Frutas'],
      },
    ]);
    expect(await countBoardCards(board.id, repositories)).toBe(1);
  });

  test('a board made from it brings the cards back, with labels and unchecked steps', async () => {
    const folder = await repositories.folders.create({ title: 'Pessoal' });
    const content = {
      columns: [
        {
          title: 'A fazer',
          cards: [
            {
              title: 'Mercado',
              description: 'Lista',
              priority: 'low' as const,
              labels: ['Casa'],
              checklist: ['Frutas', 'Pão'],
            },
          ],
          ...NO_AUTOMATION,
        },
      ],
      labels: [{ name: 'Casa', color: 'peach' as const }],
    };

    const board = await createBoardFromTemplate(folder.id, 'Compras', content, repositories);

    const [column] = await repositories.columns.listByBoard(board.id);
    const [card] = await repositories.cards.listByColumn(column!.id);
    expect(card).toMatchObject({ title: 'Mercado', description: 'Lista', priority: 'low' });
    expect((await repositories.labels.listByCard(card!.id)).map((item) => item.name)).toEqual([
      'Casa',
    ]);
    const steps = await repositories.checklist.listByCard(card!.id);
    expect(steps.map((item) => [item.text, item.isDone])).toEqual([
      ['Frutas', false],
      ['Pão', false],
    ]);
  });

  test('a template saved before the cards and automations existed still reads', async () => {
    repositories.database
      .insert(templates)
      .values({
        id: 'old-template',
        title: 'Antigo',
        content: JSON.stringify({ columns: [{ title: 'A fazer' }], labels: [] }),
        createdAt: '2026-12-01T10:00:00.000Z',
        updatedAt: '2026-12-01T10:00:00.000Z',
      })
      .run();

    expect((await repositories.templates.getById('old-template'))?.content.columns).toEqual([
      { title: 'A fazer', cards: [], ...NO_AUTOMATION },
    ]);
  });
});

describe('template automations', () => {
  test('a saved template keeps the done column and its rules, and the new board gets them', async () => {
    const { folder, board, done } = await seedBoard(repositories);
    await repositories.automations.setDone(done.id, true);
    await repositories.automations.setArchiveAfterDays(done.id, 5);

    const template = await saveBoardAsTemplate(
      board.id,
      'Com regras',
      { includeCards: false },
      repositories,
    );
    const created = await createBoardFromTemplate(
      folder.id,
      'Novo',
      template!.content,
      repositories,
    );

    const [, newDone] = await repositories.columns.listByBoard(created.id);
    expect(newDone).toMatchObject({ isDone: true, archiveAfterDays: 5 });
  });

  test('ready templates end with a done column, except the trip', () => {
    const lastIsDone = READY_TEMPLATES.map(
      (template) => template.content.columns.at(-1)?.isDone ?? false,
    );

    expect(lastIsDone).toEqual([true, true, true, false]);
  });
});

describe('templateRepository', () => {
  const content = { columns: [{ title: 'A fazer', cards: [], ...NO_AUTOMATION }], labels: [] };

  test('lists the most recently saved template first and renames it', async () => {
    const first = await repositories.templates.create('Antigo', content);
    await repositories.templates.create('Novo', content);
    // Mesmo milissegundo nos testes: a data do primeiro fica para trás.
    repositories.database.update(templates).set({ createdAt: '2026-01-01T00:00:00.000Z' }).run();
    await repositories.templates.create('Recente', content);
    await repositories.templates.rename(first.id, 'Renomeado');

    const titles = (await repositories.templates.list()).map((template) => template.title);

    expect(titles[0]).toBe('Recente');
    expect(titles).toContain('Renomeado');
  });

  test('rejects stored content that is not a valid template', async () => {
    repositories.database
      .insert(templates)
      .values({
        id: 'broken',
        title: 'Quebrado',
        content: '{"columns": []}',
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      })
      .run();

    await expect(repositories.templates.getById('broken')).rejects.toBeInstanceOf(
      CorruptedDataError,
    );
  });

  test('undoing a delete brings the template back and redo removes it again', async () => {
    const template = await repositories.templates.create('Semana', content);
    await repositories.templates.remove(template.id);

    const redo = await applyUndo({ kind: 'restoreTemplate', template }, repositories);
    const restored = await repositories.templates.getById(template.id);
    await applyUndo(redo!, repositories);

    expect(restored).toEqual(template);
    expect(await repositories.templates.getById(template.id)).toBeNull();
  });
});

describe('templateParamsSchema', () => {
  test('accepts ready ids and saved uuids, and rejects anything else', () => {
    const uuid = '6f1c2d3e-4b5a-4c6d-8e7f-9a0b1c2d3e4f';

    expect(templateParamsSchema.safeParse({ templateId: 'viagem' }).success).toBe(true);
    expect(templateParamsSchema.safeParse({ templateId: uuid }).success).toBe(true);
    expect(templateParamsSchema.safeParse({ templateId: '../etc' }).success).toBe(false);
  });
});

describe('isTemplateNameTaken', () => {
  const saved = [
    {
      id: 'saved-1',
      title: 'Rotina da manhã',
      content: { columns: [{ title: 'A fazer', cards: [], ...NO_AUTOMATION }], labels: [] },
      createdAt: '2026-12-04T10:00:00.000Z',
      updatedAt: '2026-12-04T10:00:00.000Z',
    },
  ];

  test('finds a saved or ready name, ignoring case, accents and spaces', () => {
    expect(isTemplateNameTaken('  rotina da MANHA ', saved)).toBe(true);
    expect(isTemplateNameTaken('viagem', saved)).toBe(true);
    expect(isTemplateNameTaken('Rotina da noite', saved)).toBe(false);
  });

  test('keeping its own name while renaming is not a repeat', () => {
    expect(isTemplateNameTaken('Rotina da manhã', saved, 'saved-1')).toBe(false);
  });
});
