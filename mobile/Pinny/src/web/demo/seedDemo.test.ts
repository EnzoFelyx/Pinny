import { sampleDueDate } from './seedDemo';

jest.mock('@/db/client', () => ({ db: {} }));

describe('sampleDueDate', () => {
  it('sem prazo no exemplo, sem data', () => {
    expect(sampleDueDate(undefined, new Date())).toBeNull();
  });

  it('"hoje" nunca nasce atrasado nem vira o dia', () => {
    for (const hour of [0, 12, 20, 22, 23]) {
      const now = new Date(2026, 11, 23, hour, 30);
      const due = new Date(sampleDueDate('today', now) ?? '');
      expect(due.getTime()).toBeGreaterThan(now.getTime());
      expect(due.getDate()).toBe(23);
    }
  });

  it('dias à frente ou atrás, na hora do exemplo', () => {
    const due = new Date(sampleDueDate({ days: -2, hour: 18 }, new Date(2026, 11, 23, 9)) ?? '');
    expect([due.getDate(), due.getHours()]).toEqual([21, 18]);
  });
});
