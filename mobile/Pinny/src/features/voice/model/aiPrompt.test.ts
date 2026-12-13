import { buildCardPrompt, toLocalDay } from './aiPrompt';

describe('buildCardPrompt', () => {
  test('gives the AI the calendar, the columns and the phrase', () => {
    const prompt = buildCardPrompt('estudar sexta', {
      now: new Date(2026, 11, 12, 9, 5),
      columnId: 'todo',
      columns: [
        { id: 'todo', title: 'Pendentes' },
        { id: 'done', title: 'Concluídas' },
      ],
    });

    expect(prompt).toContain('Agora: 2026-12-12, 09:05.');
    expect(prompt).toContain('- 2026-12-12: sábado (hoje)');
    expect(prompt).toContain('- 2026-12-13: domingo (amanhã)');
    expect(prompt).toContain('- 2026-12-18: sexta');
    expect(prompt).toContain('- Concluídas');
    expect(prompt).toContain('Frase: "estudar sexta"');
  });

  test('writes the day in the device time zone', () => {
    expect(toLocalDay(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05');
  });
});
