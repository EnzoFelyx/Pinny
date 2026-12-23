import type { LabelColor, Priority } from '@/features/card/model/card.types';

// Conteúdo de exemplo da demonstração na web: o mesmo quadro dos prints do portfólio.

export interface SampleCard {
  title: string;
  label: string;
  description?: string;
  priority?: Priority;
  // Prazo em dias a partir de hoje e a hora ("today" = daqui a pouco, sem virar o dia).
  due?: { days: number; hour: number } | 'today';
  steps?: readonly { text: string; isDone: boolean }[];
  hasCover?: boolean;
}

export interface SampleColumn {
  title: string;
  isDone?: boolean;
  cards: readonly SampleCard[];
}

export const SAMPLE_FOLDER = { title: 'Casa', icon: 'house', color: 'peach' } as const;
export const SAMPLE_BOARD_TITLE = 'Apê novo';

export const SAMPLE_LABELS: readonly { name: string; color: LabelColor }[] = [
  { name: 'Casa', color: 'lavender' },
  { name: 'Compras', color: 'peach' },
  { name: 'Contas', color: 'babyBlue' },
  { name: 'Amigos', color: 'mint' },
];

export const SAMPLE_COLUMNS: readonly SampleColumn[] = [
  {
    title: 'A fazer',
    cards: [
      {
        title: 'Escolher as tintas da sala',
        label: 'Casa',
        description: 'Tons claros, que combinem com a mesa de madeira.',
        priority: 'medium',
        due: { days: 5, hour: 15 },
        hasCover: true,
        steps: [
          { text: 'Separar referências', isDone: true },
          { text: 'Pedir amostras', isDone: false },
          { text: 'Testar na parede', isDone: false },
        ],
      },
      { title: 'Comprar luminária do quarto', label: 'Compras', priority: 'low' },
      { title: 'Transferir a conta de luz', label: 'Contas', due: { days: 7, hour: 12 } },
      { title: 'Chamar os amigos para conhecer', label: 'Amigos', due: { days: 14, hour: 19 } },
    ],
  },
  {
    title: 'Em andamento',
    cards: [
      {
        title: 'Receber o sofá',
        label: 'Casa',
        description: 'Avisar a portaria antes.',
        priority: 'high',
        due: 'today',
      },
      {
        title: 'Pagar a instalação da internet',
        label: 'Contas',
        priority: 'high',
        due: { days: -2, hour: 18 },
      },
      {
        title: 'Montar a estante',
        label: 'Casa',
        due: { days: 3, hour: 10 },
        steps: [
          { text: 'Conferir as peças', isDone: true },
          { text: 'Montar a base', isDone: true },
          { text: 'Fixar na parede', isDone: false },
        ],
      },
    ],
  },
  {
    title: 'Concluído',
    isDone: true,
    cards: [
      { title: 'Assinar o contrato', label: 'Contas' },
      { title: 'Fazer cópia das chaves', label: 'Casa' },
      {
        title: 'Conseguir caixas para a mudança',
        label: 'Compras',
        steps: [
          { text: 'Pedir no mercado', isDone: true },
          { text: 'Comprar fita', isDone: true },
        ],
      },
    ],
  },
];

// Outras pastas, para a Início não parecer vazia: cada quadro nasce com as colunas do app.
export const SAMPLE_OTHER_FOLDERS = [
  { title: 'Trabalho', icon: 'briefcase', color: 'babyBlue', boards: ['Entregas da semana'] },
  { title: 'Estudos', icon: 'book', color: 'mint', boards: ['Inglês', 'Leituras do mês'] },
] as const;
