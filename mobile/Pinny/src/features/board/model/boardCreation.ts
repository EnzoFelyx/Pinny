import type { Board } from './board.schema';
import type { BoardRepository } from './boardRepository';
import type { ColumnRepository } from './columnRepository';

interface BoardCreationRepositories {
  boards: BoardRepository;
  columns: ColumnRepository;
}

export interface NewBoardColumn {
  title: string;
  // Coluna "de concluídos" (automações, etapa 11).
  isDone?: boolean;
}

// As colunas com que todo quadro novo começa: a última ("Concluídas") já vem como a coluna de
// concluídos (decisão do autor, 2026-12-12).
export function defaultBoardColumns(titles: readonly string[]): NewBoardColumn[] {
  return titles.map((title, index) => ({ title, isDone: index === titles.length - 1 }));
}

// Cria o quadro no fim da pasta já com as colunas iniciais, vazias e nesta ordem.
export async function createBoardWithColumns(
  folderId: string,
  title: string,
  newColumns: readonly NewBoardColumn[],
  { boards, columns }: BoardCreationRepositories,
): Promise<Board> {
  const board = await boards.create(folderId, title);
  for (const column of newColumns) {
    await columns.create(board.id, column.title, { isDone: column.isDone ?? false });
  }
  return board;
}
