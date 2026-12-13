import { ARCHIVE_AFTER_DAYS_MAX, ARCHIVE_AFTER_DAYS_MIN } from '@/constants/limits';
import type { Column } from '@/features/board/model/board.schema';

// Automações de uma coluna (etapa 11). Uma coluna "de concluídos" marca como concluído quem entra
// nela; as duas regras só valem numa coluna assim.
export type ColumnAutomation = Pick<Column, 'isDone' | 'autoCheckChecklist' | 'archiveAfterDays'>;

export const NO_AUTOMATION: ColumnAutomation = {
  isDone: false,
  autoCheckChecklist: false,
  archiveAfterDays: null,
};

const DAY_MS = 24 * 60 * 60 * 1000;

export function automationOf(column: ColumnAutomation): ColumnAutomation {
  return {
    isDone: column.isDone,
    autoCheckChecklist: column.autoCheckChecklist,
    archiveAfterDays: column.archiveAfterDays,
  };
}

// Conclusão do cartão depois de entrar na coluna: numa de concluídos, mantém a data se já era
// concluído (senão, agora); fora dela, deixa de ser concluído.
export function completedAtOnEnter(
  current: string | null,
  target: Pick<ColumnAutomation, 'isDone'>,
  nowIso: string,
): string | null {
  return target.isDone ? (current ?? nowIso) : null;
}

// "Ao mover para Concluído, marcar todo o checklist".
export function checksChecklistOnEnter(target: ColumnAutomation): boolean {
  return target.isDone && target.autoCheckChecklist;
}

// Dias da regra de arquivar, quando ela vale (coluna de concluídos com a regra ligada).
export function activeArchiveDays(column: ColumnAutomation): number | null {
  return column.isDone ? column.archiveAfterDays : null;
}

// Concluídos até este momento já passaram dos N dias e devem ser arquivados.
export function archiveCutoff(days: number, now: Date): string {
  return new Date(now.getTime() - days * DAY_MS).toISOString();
}

export function isValidArchiveDays(days: number): boolean {
  return Number.isInteger(days) && days >= ARCHIVE_AFTER_DAYS_MIN && days <= ARCHIVE_AFTER_DAYS_MAX;
}

// As opções da roleta "Arquivar concluídos após" (1 a 30 dias).
export function archiveDayOptions(): number[] {
  return Array.from(
    { length: ARCHIVE_AFTER_DAYS_MAX - ARCHIVE_AFTER_DAYS_MIN + 1 },
    (_, index) => ARCHIVE_AFTER_DAYS_MIN + index,
  );
}
