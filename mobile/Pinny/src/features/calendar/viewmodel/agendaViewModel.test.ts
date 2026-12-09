import { act, renderHook, waitFor } from '@testing-library/react-native';

import { db } from '@/db/client';
import { openRoute } from '@/navigation/openRoute';
import { emitDataChange } from '@/test/dataChanges';
import { createTestRepositories, seedBoard } from '@/test/testRepositories';

import { changeMode, positionAt } from '../model/agendaCalendar';
import type { AgendaCard } from '../model/agendaRepository';
import { dayTitle, periodTitle, toCardItem } from './agendaItems';
import { useAgendaViewModel } from './useAgendaViewModel';

jest.mock('@/navigation/openRoute', () => ({ openRoute: jest.fn() }));

const repositories = createTestRepositories(db);
// Segunda, 18 de maio de 2026 (fuso de São Paulo nos testes).
const MONDAY = new Date(2026, 4, 18, 8);

function agendaCard(overrides: Partial<AgendaCard> = {}): AgendaCard {
  return {
    id: 'card-1',
    title: 'Enviar proposta',
    dueAt: new Date(2026, 4, 18, 10).toISOString(),
    completedAt: null,
    priority: 'high',
    columnTitle: 'Em andamento',
    boardTitle: 'Estúdio criativo',
    checklist: { done: 2, total: 3 },
    ...overrides,
  };
}

describe('agenda items', () => {
  test('a card shows its time, where it is and the deadline state', () => {
    const item = toCardItem(agendaCard(), MONDAY);

    expect(item).toMatchObject({
      timeText: '10h',
      meta: 'Estúdio criativo · Em andamento · Alta · 2/3',
      status: 'soon',
    });
    expect(item.accessibilityLabel).toContain('Enviar proposta, às 10:00');
  });

  test('a completed card is shown as done', () => {
    expect(toCardItem(agendaCard({ completedAt: MONDAY.toISOString() }), MONDAY).status).toBe(
      'done',
    );
  });

  test('titles the period and the selected day', () => {
    const week = changeMode(positionAt(new Date(2026, 4, 31), 'month'), 'week');

    expect(periodTitle(positionAt(MONDAY, 'month'))).toBe('Maio de 2026');
    expect(periodTitle(week)).toBe('31 de maio – 6 de junho');
    expect(dayTitle(MONDAY, MONDAY)).toBe('Hoje, segunda · 18 de maio');
    expect(dayTitle(new Date(2026, 4, 20), MONDAY)).toBe('Quarta · 20 de maio');
  });
});

describe('useAgendaViewModel', () => {
  async function seedTodayCard(title: string) {
    const { todo } = await seedBoard(repositories);
    const dueAt = new Date();
    dueAt.setHours(12, 0, 0, 0);
    return repositories.cards.create({ columnId: todo.id, title, dueAt: dueAt.toISOString() });
  }

  async function renderAgenda() {
    const hook = await renderHook(() => useAgendaViewModel());
    await waitFor(() => expect(hook.result.current.isLoaded).toBe(true));
    return hook;
  }

  test('opens on today, with the cards due today and a mini post-it on the day', async () => {
    const card = await seedTodayCard('Dentista');

    const { result } = await renderAgenda();

    expect(result.current.dayTitle.startsWith('Hoje, ')).toBe(true);
    expect(result.current.dayItems.map((entry) => entry.item)).toContainEqual(
      expect.objectContaining({ id: card.id }),
    );
    const today = result.current.monthWeeks.flat().find((cell) => cell.isToday);
    expect(today?.chip?.text).toBe('12h');
    expect(today?.isSelected).toBe(true);
  });

  test('reloads when the database changes', async () => {
    const { result } = await renderAgenda();
    const before = result.current.dayItems.length;

    await seedTodayCard('Mercado');
    await act(async () => emitDataChange());

    await waitFor(() => expect(result.current.dayItems.length).toBe(before + 1));
  });

  test('switches to the week strip and walks one week at a time', async () => {
    const { result } = await renderAgenda();
    const firstWeek = result.current.periodTitle;

    await act(async () => result.current.changeMode('week'));
    const days = result.current.weekDays;
    await act(async () => result.current.goNext());

    expect(days).toHaveLength(7);
    expect(days.some((day) => day.isToday && day.isSelected)).toBe(true);
    expect(result.current.periodTitle).not.toBe(firstWeek);
    expect(result.current.weekDays.some((day) => day.isToday)).toBe(false);
  });

  test('a month without deadlines shows the empty month panel', async () => {
    const { result } = await renderAgenda();

    await act(async () => result.current.goNext());
    await act(async () => result.current.goNext());

    await waitFor(() => expect(result.current.isMonthEmpty).toBe(true));
  });

  test('"Hoje" brings the selection back to today', async () => {
    const { result } = await renderAgenda();
    await act(async () => result.current.goNext());

    await act(async () => result.current.goToday());

    expect(result.current.dayTitle.startsWith('Hoje, ')).toBe(true);
  });

  test('opens the card', async () => {
    const { result } = await renderAgenda();

    await act(async () => result.current.openCard('card-1'));

    expect(openRoute).toHaveBeenCalledWith({
      pathname: '/card/[cardId]',
      params: { cardId: 'card-1' },
    });
  });
});
