import type { DraftContext } from './cardDraft';
import { type AiSuggestion, aiSuggestionSchema, toCardDraft } from './aiSuggestion';

// Sábado, 12 de dezembro de 2026, 10:00 (fuso America/Sao_Paulo, fixado no Jest).
const now = new Date(2026, 11, 12, 10, 0);
const context: DraftContext = {
  now,
  columnId: 'todo',
  columns: [
    { id: 'todo', title: 'Pendentes' },
    { id: 'doing', title: 'Em andamento' },
  ],
};

function suggestion(fields: Partial<AiSuggestion>): AiSuggestion {
  return aiSuggestionSchema.parse({ title: 'Estudar', ...fields });
}

const localTime = (iso: string | null) => (iso ? new Date(iso).toString() : null);

describe('aiSuggestionSchema', () => {
  test('fills missing fields as not said and ignores an unknown priority', () => {
    const parsed = aiSuggestionSchema.parse({ title: 'Ligar', priority: 'urgentíssima' });

    expect(parsed).toEqual({
      title: 'Ligar',
      details: '',
      dueDate: '',
      dueTime: '',
      priority: 'none',
      column: '',
    });
  });

  test('rejects an answer without a title', () => {
    expect(() => aiSuggestionSchema.parse({ details: 'algo' })).toThrow();
  });
});

describe('toCardDraft', () => {
  test('turns the AI fields into the card preview, completing the time the rules missed', () => {
    const draft = toCardDraft(
      suggestion({
        title: 'mandar a proposta',
        details: 'com o orçamento revisado',
        dueDate: '2026-12-18',
        dueTime: '17:30',
        priority: 'high',
      }),
      'mandar a proposta sexta no fim da tarde com o orçamento revisado, é urgente',
      context,
    );

    expect(draft).toEqual({
      title: 'Mandar a proposta',
      description: 'Com o orçamento revisado',
      dueAt: new Date(2026, 11, 18, 17, 30).toISOString(),
      priority: 'high',
      columnId: 'todo',
    });
  });

  test('prefers the due date the rules understand over the AI one', () => {
    const draft = toCardDraft(
      suggestion({ dueDate: '2026-12-20', dueTime: '08:00' }),
      'estudar amanhã às 14h',
      context,
    );

    expect(localTime(draft.dueAt)).toBe(new Date(2026, 11, 13, 14, 0).toString());
  });

  test('a day without time is at 9h, and a time already past today goes to tomorrow', () => {
    const dayOnly = toCardDraft(suggestion({ dueDate: '2026-12-31' }), 'no fim do ano', context);
    const timeOnly = toCardDraft(suggestion({ dueTime: '08:00' }), 'cedinho', context);

    expect(localTime(dayOnly.dueAt)).toBe(new Date(2026, 11, 31, 9, 0).toString());
    expect(localTime(timeOnly.dueAt)).toBe(new Date(2026, 11, 13, 8, 0).toString());
  });

  test('ignores a due date the AI invented when the phrase does not talk about time', () => {
    const draft = toCardDraft(
      suggestion({ dueDate: '2026-12-13', dueTime: '09:00' }),
      'comprar pão e leite',
      context,
    );

    expect(draft.dueAt).toBeNull();
  });

  test('takes only the part of the AI due date that the phrase talks about', () => {
    const draft = toCardDraft(
      suggestion({ dueDate: '2026-12-20', dueTime: '19:00' }),
      'ligar para a Ana à noite',
      context,
    );

    expect(localTime(draft.dueAt)).toBe(new Date(2026, 11, 12, 19, 0).toString());
  });

  test('drops due dates that are malformed, impossible or already past', () => {
    const cases = ['18/12/2026', '2026-02-30', '2026-12-01'].map((dueDate) =>
      toCardDraft(suggestion({ dueDate, dueTime: '25:00' }), 'estudar', context),
    );

    expect(cases.map((draft) => draft.dueAt)).toEqual([null, null, null]);
  });

  test('uses a column only when its name was really said', () => {
    const said = toCardDraft(
      suggestion({ column: 'em andamento' }),
      'revisar o texto na coluna Em Andamento',
      context,
    );
    const guessed = toCardDraft(suggestion({ column: 'Em andamento' }), 'revisar', context);

    expect(said.columnId).toBe('doing');
    expect(guessed.columnId).toBe('todo');
  });

  test('keeps the words that were said instead of a title with invented words', () => {
    const draft = toCardDraft(suggestion({ title: 'Comprar picolé' }), 'Picolé', context);

    expect(draft.title).toBe('Picolé');
  });

  test('drops a description with words that were not said', () => {
    const draft = toCardDraft(
      suggestion({ title: 'Ligar para a Ana', details: 'Lembrar do aniversário dela' }),
      'ligar para a Ana',
      context,
    );

    expect(draft.description).toBe('');
  });

  test('drops a description that only repeats the title', () => {
    const draft = toCardDraft(suggestion({ details: 'estudar' }), 'estudar', context);

    expect(draft.description).toBe('');
  });

  test('fails on an empty title, so the rules take over', () => {
    expect(() => toCardDraft(suggestion({ title: '  ' }), 'estudar', context)).toThrow();
  });
});
