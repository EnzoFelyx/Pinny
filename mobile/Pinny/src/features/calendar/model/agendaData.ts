import {
  type ChecklistRepository,
  checklistRepository,
} from '@/features/card/model/checklistRepository';

import { type DateRange, dayKey } from './agendaCalendar';
import { type AgendaCard, type AgendaRepository, agendaRepository } from './agendaRepository';

interface AgendaRepositories {
  agenda: AgendaRepository;
  checklist: ChecklistRepository;
}

const defaultRepositories: AgendaRepositories = {
  agenda: agendaRepository,
  checklist: checklistRepository,
};

// Os cartões com prazo nos dias à vista, já com o progresso do checklist (uma consulta só para
// todos os cartões).
export async function loadAgendaCards(
  range: DateRange,
  repositories: AgendaRepositories = defaultRepositories,
): Promise<AgendaCard[]> {
  const rows = await repositories.agenda.listDueBetween(range);
  const progress = await repositories.checklist.progressByCards(rows.map((row) => row.id));
  return rows.map((row) => ({ ...row, checklist: progress[row.id] ?? null }));
}

// Cartões agrupados pelo dia do prazo (no fuso do aparelho), na ordem do horário.
export function groupByDay(items: readonly AgendaCard[]): Map<string, AgendaCard[]> {
  const groups = new Map<string, AgendaCard[]>();
  for (const item of items) {
    const key = dayKey(new Date(item.dueAt));
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return groups;
}
