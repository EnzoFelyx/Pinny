import { MAX_SCHEDULED_REMINDERS } from '@/constants/limits';
import { ptBR } from '@/i18n/pt-BR';
import { formatClockTime, formatShortDate, relativeDayOf } from '@/utils/date';

const text = ptBR.reminders;
const MINUTE_MS = 60 * 1000;

// Cartão que pode ter lembrete: ativo, com prazo e com a opção de lembrete escolhida.
export interface ReminderCandidate {
  cardId: string;
  title: string;
  dueAt: string;
  reminderMinutes: number;
  boardTitle: string;
}

// Notificação que deveria estar agendada para o cartão (uma por cartão, com o id dele).
export interface PlannedReminder {
  cardId: string;
  fireAt: Date;
  title: string;
  body: string;
}

// Notificação já agendada no aparelho, com a marca do que ela mostra (para saber se mudou).
export interface ScheduledReminder {
  cardId: string;
  fingerprint: string;
}

export function reminderFingerprint(reminder: PlannedReminder): string {
  return `${reminder.fireAt.toISOString()}|${reminder.title}|${reminder.body}`;
}

// "Hoje às 10:00", "Amanhã às 10:00" ou "22 mai às 10:00", contado do momento em que a
// notificação toca (não de agora).
export function reminderWhen(due: Date, fireAt: Date): string {
  const time = formatClockTime(due);
  const relative = relativeDayOf(due, fireAt);
  if (relative === 'today') return text.today(time);
  if (relative === 'tomorrow') return text.tomorrow(time);
  return text.on(formatShortDate(due), time);
}

// Quais lembretes deveriam estar agendados agora: só os que ainda vão tocar, dos mais próximos
// para os mais distantes, até o limite do iOS (com folga).
export function planReminders(
  candidates: readonly ReminderCandidate[],
  now: Date,
  limit: number = MAX_SCHEDULED_REMINDERS,
): PlannedReminder[] {
  return candidates
    .flatMap((candidate) => {
      const due = new Date(candidate.dueAt);
      if (Number.isNaN(due.getTime())) return [];
      const fireAt = new Date(due.getTime() - candidate.reminderMinutes * MINUTE_MS);
      if (fireAt.getTime() <= now.getTime()) return [];
      return [
        {
          cardId: candidate.cardId,
          fireAt,
          title: candidate.title,
          body: text.body(reminderWhen(due, fireAt), candidate.boardTitle),
        },
      ];
    })
    .sort((a, b) => a.fireAt.getTime() - b.fireAt.getTime())
    .slice(0, limit);
}

export interface ReminderChanges {
  cancel: string[];
  schedule: PlannedReminder[];
}

// O que mudar no aparelho para ficar igual ao plano: cancelar o que sobrou ou mudou e agendar o
// que falta ou mudou. O que já está certo não é tocado.
export function diffReminders(
  planned: readonly PlannedReminder[],
  scheduled: readonly ScheduledReminder[],
): ReminderChanges {
  const plannedById = new Map(planned.map((reminder) => [reminder.cardId, reminder]));
  const scheduledById = new Map(scheduled.map((reminder) => [reminder.cardId, reminder]));
  const cancel = scheduled
    .filter((reminder) => {
      const wanted = plannedById.get(reminder.cardId);
      return !wanted || reminderFingerprint(wanted) !== reminder.fingerprint;
    })
    .map((reminder) => reminder.cardId);
  const schedule = planned.filter(
    (reminder) => scheduledById.get(reminder.cardId)?.fingerprint !== reminderFingerprint(reminder),
  );
  return { cancel, schedule };
}
