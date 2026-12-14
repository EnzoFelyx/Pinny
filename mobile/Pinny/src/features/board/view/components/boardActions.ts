// Ações que a tela do quadro repassa às colunas e aos cartões (vindas do ViewModel), agrupadas
// para as props não se repetirem em cada nível.

export interface CardActions {
  // Intenção final do arraste ou das ações de acessibilidade.
  move: (cardId: string, toColumnId: string, toIndex: number) => void;
  // Leva o cartão ao topo da coluna vizinha e devolve o texto para o leitor de tela.
  moveToAdjacentColumn: (cardId: string, step: -1 | 1) => string | null;
  openMoveCard: (cardId: string) => void;
  // Toque no cartão: no modo de seleção, marca ou desmarca; fora dele, abre o detalhe.
  press: (cardId: string) => void;
}

export interface ColumnActions {
  addCard: (columnId: string) => void;
  move: (columnId: string, step: -1 | 1) => void;
  // Solta numa vaga do quadro (arraste pelo cabeçalho).
  moveTo: (columnId: string, toIndex: number) => void;
  duplicate: (columnId: string) => void;
  // Menu da coluna: abre a tela "Automações".
  openAutomations: (columnId: string) => void;
  rename: (columnId: string, title: string) => void;
  requestDelete: (columnId: string) => void;
  // Modo de seleção: "Selecionar todos" e "Limpar" da coluna.
  selectAllCards: (columnId: string) => void;
  clearSelection: (columnId: string) => void;
}

// Feedback tátil do arraste.
export interface DragHaptics {
  lift: () => void;
  tick: () => void;
  drop: () => void;
}
