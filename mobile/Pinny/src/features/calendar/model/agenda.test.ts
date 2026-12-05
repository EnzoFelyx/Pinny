import { archiveFolder } from '@/features/folders/model/folderArchive';
import { createChecklistRepository } from '@/features/card/model/checklistRepository';
import { createTestRepositories, seedBoard, type TestRepositories } from '@/test/testRepositories';

import {
  type AgendaPosition,
  changeMode,
  dayKey,
  monthWeeks,
  positionAt,
  selectDay,
  stepPosition,
  visibleRange,
  weekDays,
} from './agendaCalendar';
import { groupByDay, loadAgendaCards } from './agendaData';
import { createAgendaRepository } from './agendaRepository';

// Segunda, 18 de maio de 2026 (fuso de São Paulo nos testes).
const MONDAY = new Date(2026, 4, 18, 15, 30);

describe('agenda calendar', () => {
  test('weeks start on Sunday', () => {
    const days = weekDays(MONDAY);

    expect(days.map((day) => day.getDate())).toEqual([17, 18, 19, 20, 21, 22, 23]);
    expect(days[0]?.getDay()).toBe(0);
  });

  test('the month grid covers whole weeks, with the edges of the nearby months', () => {
    const weeks = monthWeeks(new Date(2026, 4, 1));

    expect(weeks).toHaveLength(6);
    expect(dayKey(weeks[0]![0]!)).toBe('2026-04-26');
    expect(dayKey(weeks[5]![6]!)).toBe('2026-06-06');
  });

  test('a month that fits in four weeks has four rows', () => {
    // Fevereiro de 2026 começa num domingo e tem 28 dias.
    expect(monthWeeks(new Date(2026, 1, 1))).toHaveLength(4);
  });

  test('the visible range is the month grid or the week of the selected day', () => {
    const month = positionAt(MONDAY, 'month');
    const week = changeMode(month, 'week');

    expect(dayKey(visibleRange(month).start)).toBe('2026-04-26');
    expect(dayKey(visibleRange(month).end)).toBe('2026-06-07');
    expect(dayKey(visibleRange(week).start)).toBe('2026-05-17');
    expect(dayKey(visibleRange(week).end)).toBe('2026-05-24');
  });

  test('the month arrows select the 1st, or today when today is in that month', () => {
    const start = positionAt(MONDAY, 'month');

    const next = stepPosition(start, 1, MONDAY);
    const back = stepPosition(next, -1, MONDAY);

    expect(dayKey(next.selected)).toBe('2026-06-01');
    expect(dayKey(back.selected)).toBe('2026-05-18');
  });

  test('the week arrows move the selected day by seven days', () => {
    const week: AgendaPosition = positionAt(MONDAY, 'week');

    expect(dayKey(stepPosition(week, 1, MONDAY).selected)).toBe('2026-05-25');
    expect(dayKey(stepPosition(week, -1, MONDAY).month)).toBe('2026-05-01');
  });

  test('picking a day from a nearby month moves to that month', () => {
    const position = selectDay(positionAt(MONDAY, 'month'), new Date(2026, 5, 2));

    expect(dayKey(position.month)).toBe('2026-06-01');
  });
});

describe('agenda cards', () => {
  let repositories: TestRepositories;

  beforeEach(() => {
    repositories = createTestRepositories();
  });

  function load(position: AgendaPosition) {
    return loadAgendaCards(visibleRange(position), {
      agenda: createAgendaRepository(repositories.database),
      checklist: createChecklistRepository(repositories.database),
    });
  }

  test('lists the cards due in the range in time order, with board, column and checklist', async () => {
    const { todo } = await seedBoard(repositories);
    const late = await repositories.cards.create({
      columnId: todo.id,
      title: 'Tarde',
      dueAt: new Date(2026, 4, 18, 17).toISOString(),
    });
    await repositories.cards.create({
      columnId: todo.id,
      title: 'Manhã',
      dueAt: new Date(2026, 4, 18, 9).toISOString(),
    });
    await repositories.cards.create({
      columnId: todo.id,
      title: 'Outro mês',
      dueAt: new Date(2026, 7, 1, 9).toISOString(),
    });
    await repositories.checklist.add(late.id, 'Passo');

    const cards = await load(positionAt(MONDAY, 'week'));

    expect(cards.map((card) => card.title)).toEqual(['Manhã', 'Tarde']);
    expect(cards[1]).toMatchObject({
      boardTitle: 'Semana',
      columnTitle: 'Pendentes',
      checklist: { done: 0, total: 1 },
    });
  });

  test('leaves out archived cards and cards in archived folders', async () => {
    const { todo } = await seedBoard(repositories);
    const dueAt = new Date(2026, 4, 18, 9).toISOString();
    const archived = await repositories.cards.create({ columnId: todo.id, title: 'A', dueAt });
    await repositories.cards.update(archived.id, { archivedAt: dueAt });
    const other = await seedBoard(repositories);
    await repositories.cards.create({ columnId: other.todo.id, title: 'B', dueAt });
    await archiveFolder(other.folder.id, repositories.folders);
    await repositories.cards.create({ columnId: todo.id, title: 'Ativo', dueAt });

    const cards = await load(positionAt(MONDAY, 'month'));

    expect(cards.map((card) => card.title)).toEqual(['Ativo']);
  });

  test('groups the cards by the local day of the deadline', async () => {
    const { todo } = await seedBoard(repositories);
    // 23h em São Paulo já é o dia seguinte em UTC: o grupo é o dia daqui.
    await repositories.cards.create({
      columnId: todo.id,
      title: 'Noite',
      dueAt: new Date(2026, 4, 18, 23).toISOString(),
    });

    const groups = groupByDay(await load(positionAt(MONDAY, 'week')));

    expect([...groups.keys()]).toEqual(['2026-05-18']);
  });
});
