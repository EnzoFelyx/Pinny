import { type AiEngine, createAiInterpreter } from './aiInterpreter';
import { CARD_INSTRUCTIONS } from './aiPrompt';
import type { DraftContext } from './cardDraft';

const now = new Date(2026, 11, 12, 10, 0);
const context: DraftContext = {
  now,
  columnId: 'todo',
  columns: [{ id: 'todo', title: 'Pendentes' }],
};
const spoken = 'Me lembra de estudar para a prova amanhã às 14h, capítulos 3 e 4';

function engineWith(overrides: Partial<AiEngine>): AiEngine {
  return {
    isAvailable: jest.fn().mockResolvedValue(true),
    suggest: jest.fn().mockResolvedValue({
      title: 'Estudar para a prova',
      details: 'Capítulos 3 e 4',
      dueDate: '',
      dueTime: '',
      priority: 'none',
      column: '',
    }),
    ...overrides,
  };
}

beforeEach(() => {
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

describe('createAiInterpreter', () => {
  test('with Apple Intelligence, the AI fills the card', async () => {
    const engine = engineWith({});

    const draft = await createAiInterpreter(engine).interpret(spoken, context);

    expect(engine.suggest).toHaveBeenCalledWith(
      CARD_INSTRUCTIONS,
      expect.stringContaining(`Frase: "${spoken}"`),
    );
    expect(draft.title).toBe('Estudar para a prova');
    expect(draft.description).toBe('Capítulos 3 e 4');
    expect(new Date(draft.dueAt ?? '').toString()).toBe(new Date(2026, 11, 13, 14).toString());
  });

  test('without Apple Intelligence, uses the rules and never calls the AI', async () => {
    const engine = engineWith({ isAvailable: jest.fn().mockResolvedValue(false) });

    const draft = await createAiInterpreter(engine).interpret(spoken, context);

    expect(engine.suggest).not.toHaveBeenCalled();
    expect(draft.title).toBe('Estudar para a prova, capítulos 3 e 4');
  });

  test('falls back to the rules when the AI fails or answers out of shape', async () => {
    const failing = engineWith({ suggest: jest.fn().mockRejectedValue(new Error('guardrail')) });
    const malformed = engineWith({ suggest: jest.fn().mockResolvedValue({ title: '' }) });

    const drafts = await Promise.all([
      createAiInterpreter(failing).interpret(spoken, context),
      createAiInterpreter(malformed).interpret(spoken, context),
    ]);

    expect(drafts.map((draft) => draft.title)).toEqual([
      'Estudar para a prova, capítulos 3 e 4',
      'Estudar para a prova, capítulos 3 e 4',
    ]);
  });

  test('falls back to the rules when the AI takes too long', async () => {
    jest.useFakeTimers();
    const engine = engineWith({ suggest: () => new Promise(() => undefined) });

    const pending = createAiInterpreter(engine, undefined, 1000).interpret(spoken, context);
    await jest.advanceTimersByTimeAsync(1000);

    expect((await pending).title).toBe('Estudar para a prova, capítulos 3 e 4');
  });
});
