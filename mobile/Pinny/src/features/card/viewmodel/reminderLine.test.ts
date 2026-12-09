import { reminderLine } from './dueDateText';

const DUE = new Date('2026-05-18T10:00:00-03:00');

describe('reminderLine', () => {
  test('shows the time the reminder fires', () => {
    expect(reminderLine(DUE, 15)).toBe('Lembrete às 09:45');
  });

  test('names the special options', () => {
    expect(reminderLine(DUE, 0)).toBe('Lembrete na hora');
    expect(reminderLine(DUE, 1440)).toBe('Lembrete 1 dia antes, às 10:00');
  });

  test('has no line without a reminder', () => {
    expect(reminderLine(DUE, null)).toBeNull();
  });
});
