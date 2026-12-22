import { type LiveActivityCandidate, liveActivityWhen, planLiveActivity } from './liveActivityPlan';

const NOW = new Date('2026-05-18T08:00:00-03:00');

function candidate(overrides: Partial<LiveActivityCandidate> = {}): LiveActivityCandidate {
  return {
    cardId: 'card-1',
    title: 'Enviar proposta',
    dueAt: '2026-05-18T10:00:00-03:00',
    completedAt: null,
    columnTitle: 'Em andamento',
    checklistDone: 0,
    checklistTotal: 0,
    ...overrides,
  };
}

describe('liveActivityWhen', () => {
  test('says "Hoje" with the time when the deadline is today', () => {
    expect(liveActivityWhen(new Date('2026-05-18T10:00:00-03:00'), NOW)).toBe('Hoje, 10:00');
  });

  test('says "Amanhã" with the time when the deadline is tomorrow', () => {
    expect(liveActivityWhen(new Date('2026-05-19T07:30:00-03:00'), NOW)).toBe('Amanhã, 07:30');
  });

  test('uses the short date when the deadline is neither today nor tomorrow', () => {
    expect(liveActivityWhen(new Date('2026-05-22T10:00:00-03:00'), NOW)).toBe('22 mai, 10:00');
  });
});

describe('planLiveActivity', () => {
  test('returns null for a user with no cards', () => {
    expect(planLiveActivity([], NOW)).toBeNull();
  });

  test('builds the payload of the only card due soon', () => {
    const content = planLiveActivity([candidate({ checklistDone: 2, checklistTotal: 5 })], NOW);

    expect(content).toEqual({
      cardId: 'card-1',
      appName: 'Pinny',
      title: 'Enviar proposta',
      subtitle: 'Hoje, 10:00 · Em andamento',
      dueAtMs: new Date('2026-05-18T10:00:00-03:00').getTime(),
      checklistDone: 2,
      checklistTotal: 5,
      checklistLabel: '2 de 5',
      remainingLabel: 'Faltam',
      overdueLabel: 'Atrasado',
    });
  });

  test('leaves the checklist label empty when the card has no checklist', () => {
    const content = planLiveActivity([candidate()], NOW);

    expect(content?.checklistLabel).toBe('');
  });

  test('says "Amanhã" in the subtitle when the card is due tomorrow within 24 hours', () => {
    const content = planLiveActivity([candidate({ dueAt: '2026-05-19T07:00:00-03:00' })], NOW);

    expect(content?.subtitle).toBe('Amanhã, 07:00 · Em andamento');
  });

  test('picks the card with the nearest deadline regardless of the input order', () => {
    const content = planLiveActivity(
      [
        candidate({ cardId: 'later', dueAt: '2026-05-18T20:00:00-03:00' }),
        candidate({ cardId: 'nearest', dueAt: '2026-05-18T09:00:00-03:00' }),
        candidate({ cardId: 'middle', dueAt: '2026-05-18T12:00:00-03:00' }),
      ],
      NOW,
    );

    expect(content?.cardId).toBe('nearest');
  });

  test('does not mutate the candidates array', () => {
    const candidates = [
      candidate({ cardId: 'b', dueAt: '2026-05-18T12:00:00-03:00' }),
      candidate({ cardId: 'a', dueAt: '2026-05-18T09:00:00-03:00' }),
    ];

    planLiveActivity(candidates, NOW);

    expect(candidates.map((item) => item.cardId)).toEqual(['b', 'a']);
  });

  test('ignores completed cards', () => {
    const content = planLiveActivity(
      [candidate({ completedAt: '2026-05-18T07:00:00-03:00' })],
      NOW,
    );

    expect(content).toBeNull();
  });

  test('skips a completed card and picks the next one due soon', () => {
    const content = planLiveActivity(
      [
        candidate({
          cardId: 'done',
          dueAt: '2026-05-18T09:00:00-03:00',
          completedAt: '2026-05-18T07:00:00-03:00',
        }),
        candidate({ cardId: 'open', dueAt: '2026-05-18T11:00:00-03:00' }),
      ],
      NOW,
    );

    expect(content?.cardId).toBe('open');
  });

  test('ignores overdue cards', () => {
    expect(planLiveActivity([candidate({ dueAt: '2026-05-18T07:59:00-03:00' })], NOW)).toBeNull();
  });

  test('ignores cards due in more than 24 hours', () => {
    expect(planLiveActivity([candidate({ dueAt: '2026-05-19T08:01:00-03:00' })], NOW)).toBeNull();
  });

  test('includes a card due exactly 24 hours from now', () => {
    const content = planLiveActivity([candidate({ dueAt: '2026-05-19T08:00:00-03:00' })], NOW);

    expect(content?.cardId).toBe('card-1');
  });

  test('includes a card due at this very moment', () => {
    const content = planLiveActivity([candidate({ dueAt: NOW.toISOString() })], NOW);

    expect(content?.cardId).toBe('card-1');
  });

  test('ignores a card whose deadline is not a valid date', () => {
    expect(planLiveActivity([candidate({ dueAt: 'não é data' })], NOW)).toBeNull();
  });

  test('keeps working when an invalid deadline sits next to a valid one', () => {
    const content = planLiveActivity(
      [candidate({ cardId: 'broken', dueAt: '' }), candidate({ cardId: 'valid' })],
      NOW,
    );

    expect(content?.cardId).toBe('valid');
  });

  test('keeps the checklist as 0 of 0 for a card without checklist', () => {
    const content = planLiveActivity([candidate()], NOW);

    expect(content?.checklistDone).toBe(0);
    expect(content?.checklistTotal).toBe(0);
  });
});
