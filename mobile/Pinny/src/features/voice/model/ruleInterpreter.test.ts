import type { DraftContext } from './cardDraft';
import { interpretByRules } from './ruleInterpreter';

// Quarta-feira, 13 de maio de 2026, 10:30 (fuso de São Paulo, fixado no Jest).
const NOW = new Date(2026, 4, 13, 10, 30);
const context: DraftContext = {
  now: NOW,
  columns: [
    { id: 'todo', title: 'A fazer' },
    { id: 'doing', title: 'Em andamento' },
    { id: 'done', title: 'Concluído' },
  ],
  columnId: 'todo',
};

const at = (day: number, hours: number, minutes = 0, month = 4) =>
  new Date(2026, month, day, hours, minutes).toISOString();

const interpret = (text: string) => interpretByRules(text, context);

describe('interpretByRules', () => {
  test('the example from the plan: title and tomorrow at 14h', () => {
    expect(interpret('Me lembra de estudar amanhã às 14h')).toMatchObject({
      title: 'Estudar',
      dueAt: at(14, 14),
      priority: null,
      columnId: 'todo',
      description: '',
    });
  });

  test('the Figma example: today at ten in the morning, high priority', () => {
    expect(
      interpret(
        'Me lembra de enviar a proposta para a Marina hoje às dez da manhã, com prioridade alta.',
      ),
    ).toMatchObject({
      title: 'Enviar a proposta para a Marina',
      dueAt: at(13, 10),
      priority: 'high',
    });
  });

  test.each([
    ['Pagar o aluguel sexta', at(15, 9)],
    ['Pagar o aluguel na sexta-feira que vem às 18:30', at(15, 18, 30)],
    ['Reunião quarta que vem', at(20, 9)],
    ['Reunião quarta', at(13, 9)],
    ['Dentista depois de amanhã às 3 da tarde', at(15, 15)],
    ['Dentista às 3', at(13, 15)],
    ['Dentista às 3 e meia da tarde', at(13, 15, 30)],
    ['Almoço com a Ana ao meio-dia', at(13, 12)],
    ['Café às 8h', at(14, 8)],
    ['Entregar o trabalho dia 20', at(20, 9)],
    ['Entregar o trabalho dia 5', at(5, 9, 0, 5)],
    ['Renovar o passaporte no dia 2 de março', new Date(2027, 2, 2, 9).toISOString()],
    ['Ligar para o banco daqui a 3 dias', at(16, 9)],
  ])('reads the deadline in "%s"', (text, expected) => {
    expect(interpret(text).dueAt).toBe(expected);
  });

  test('numbers that are not times stay in the title', () => {
    expect(interpret('Ler 20 páginas do livro')).toMatchObject({
      title: 'Ler 20 páginas do livro',
      dueAt: null,
    });
  });

  test('a column said by name is chosen and leaves the title', () => {
    expect(interpret('Revisar o relatório na coluna em andamento, urgente')).toMatchObject({
      title: 'Revisar o relatório',
      columnId: 'doing',
      priority: 'high',
    });
  });

  test.each([
    ['Preciso comprar pão', 'Comprar pão'],
    ['Anota aí que tenho que ligar pra mãe', 'Ligar pra mãe'],
    ['Ok Pinny, cria um cartão para organizar a mesa', 'Organizar a mesa'],
  ])('drops the opening words of "%s"', (text, title) => {
    expect(interpret(text).title).toBe(title);
  });

  test('a phrase with only a deadline keeps the whole phrase as the title', () => {
    expect(interpret('amanhã às 14h').title).toBe('Amanhã às 14h');
  });
});
