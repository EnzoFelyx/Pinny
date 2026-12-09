import { fireEvent, render, screen } from '@testing-library/react-native';

import { positionAt } from '../../model/agendaCalendar';
import { groupByDay } from '../../model/agendaData';
import type { AgendaCard } from '../../model/agendaRepository';
import { toCardItem, toMonthCells, toWeekStrip } from '../../viewmodel/agendaItems';
import { AgendaCardRow } from './AgendaCardRow';
import { MonthGrid } from './MonthGrid';
import { PeriodNavigator } from './PeriodNavigator';
import { WeekStrip } from './WeekStrip';

// Segunda, 18 de maio de 2026 (fuso de São Paulo nos testes).
const MONDAY = new Date(2026, 4, 18, 8);
const headers = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((initial, index) => ({
  key: String(index),
  initial,
}));

function agendaCard(id: string, hour: number): AgendaCard {
  return {
    id,
    title: `Cartão ${id}`,
    dueAt: new Date(2026, 4, 18, hour).toISOString(),
    completedAt: null,
    priority: null,
    columnTitle: 'Pendentes',
    boardTitle: 'Semana',
    checklist: null,
  };
}

const groups = groupByDay([agendaCard('a', 10), agendaCard('b', 14), agendaCard('c', 16)]);

describe('MonthGrid', () => {
  test('shows the first time of the day as a mini post-it and "+N" for the rest', async () => {
    const onSelectDay = jest.fn();
    await render(
      <MonthGrid
        weekdayHeaders={headers}
        weeks={toMonthCells(positionAt(MONDAY, 'month'), groups, MONDAY)}
        onSelectDay={onSelectDay}
      />,
    );

    expect(screen.getByText('10h')).toBeTruthy();
    expect(screen.getByText('+2')).toBeTruthy();
    await fireEvent.press(screen.getAllByText('20')[0]!);
    expect(onSelectDay.mock.calls[0]?.[0]?.getDate()).toBe(20);
  });
});

describe('WeekStrip', () => {
  test('lists the seven days and picks one', async () => {
    const onSelectDay = jest.fn();
    const days = toWeekStrip(positionAt(MONDAY, 'week'), groups, MONDAY);
    await render(<WeekStrip days={days} onSelectDay={onSelectDay} />);

    expect(screen.getAllByRole('button')).toHaveLength(7);
    await fireEvent.press(screen.getAllByRole('button')[0]!);
    expect(onSelectDay.mock.calls[0]?.[0]?.getDate()).toBe(17);
  });
});

describe('PeriodNavigator', () => {
  test('walks back and forth', async () => {
    const onPrevious = jest.fn();
    const onNext = jest.fn();
    await render(
      <PeriodNavigator
        title="Maio de 2026"
        previousA11y="Mês anterior"
        nextA11y="Próximo mês"
        onPrevious={onPrevious}
        onNext={onNext}
      />,
    );

    await fireEvent.press(screen.getByRole('button', { name: 'Mês anterior' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Próximo mês' }));

    expect(screen.getByText('Maio de 2026')).toBeTruthy();
    expect(onPrevious).toHaveBeenCalledTimes(1);
    expect(onNext).toHaveBeenCalledTimes(1);
  });
});

describe('AgendaCardRow', () => {
  test('shows the time, title and where the card is, and opens it', async () => {
    const onOpen = jest.fn();
    const item = toCardItem(agendaCard('a', 10), MONDAY);
    await render(<AgendaCardRow card={item} hint="Abre o cartão" onOpen={onOpen} />);

    expect(screen.getByText('10h')).toBeTruthy();
    expect(screen.getByText('Semana · Pendentes')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button'));
    expect(onOpen).toHaveBeenCalledWith('a');
  });
});
