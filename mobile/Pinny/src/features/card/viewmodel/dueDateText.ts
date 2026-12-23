import { DEVICE_FEATURES } from '@/constants/deviceFeatures';
import { ptBR } from '@/i18n/pt-BR';
import { formatClockTime, formatDayWithDate } from '@/utils/date';

const text = ptBR.card.detail;
const reminderText = ptBR.reminders;
const DAY_BEFORE_MINUTES = 1440;
const MINUTE_MS = 60 * 1000;

export interface DueDateParts {
  // "Hoje, 18 mai", "Amanhã, 19 mai" ou "Sex, 22 mai".
  day: string;
  // "10:00".
  time: string;
}

// Partes do prazo do cartão, como no bloco do Figma.
export function dueDateParts(due: Date, now: Date): DueDateParts {
  return { day: formatDayWithDate(due, now, text.relativeDays), time: formatClockTime(due) };
}

// "Hoje, 18 mai · 10:00".
export function formatDueDate(due: Date, now: Date): string {
  const { day, time } = dueDateParts(due, now);
  return text.dueValue(day, time);
}

// Linha do lembrete embaixo do prazo: "Lembrete às 9:45", "Lembrete na hora" ou "Lembrete 1 dia
// antes, às 10:00". null = sem lembrete (na web nunca há).
export function reminderLine(due: Date, reminderMinutes: number | null): string | null {
  if (reminderMinutes === null || !DEVICE_FEATURES.notifications) return null;
  if (reminderMinutes === 0) return reminderText.onTime;
  if (reminderMinutes === DAY_BEFORE_MINUTES) return reminderText.dayBefore(formatClockTime(due));
  return reminderText.atTime(
    formatClockTime(new Date(due.getTime() - reminderMinutes * MINUTE_MS)),
  );
}
