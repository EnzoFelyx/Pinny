import { archiveFolder } from '@/features/folders/model/folderArchive';
import { createTestRepositories, seedBoard, type TestRepositories } from '@/test/testRepositories';

import type { NotificationAccess, NotificationService } from './notificationService';
import {
  diffReminders,
  type PlannedReminder,
  planReminders,
  type ReminderCandidate,
  reminderFingerprint,
  type ScheduledReminder,
} from './reminderPlan';
import { createReminderRepository } from './reminderRepository';
import { syncReminders } from './reminderSync';

const NOW = new Date('2026-05-18T08:00:00-03:00');

function candidate(overrides: Partial<ReminderCandidate> = {}): ReminderCandidate {
  return {
    cardId: 'card-1',
    title: 'Enviar proposta',
    dueAt: '2026-05-18T10:00:00-03:00',
    reminderMinutes: 15,
    boardTitle: 'Estúdio criativo',
    ...overrides,
  };
}

// Aparelho de mentira: guarda as notificações agendadas num mapa.
function fakeNotifications(access: NotificationAccess = 'granted') {
  const scheduled = new Map<string, PlannedReminder>();
  const service: NotificationService = {
    getAccess: () => Promise.resolve(access),
    requestAccess: () => Promise.resolve(true),
    listScheduled: () =>
      Promise.resolve(
        [...scheduled.values()].map((reminder) => ({
          cardId: reminder.cardId,
          fingerprint: reminderFingerprint(reminder),
        })),
      ),
    schedule: (reminder) => {
      scheduled.set(reminder.cardId, reminder);
      return Promise.resolve();
    },
    cancel: (cardId) => {
      scheduled.delete(cardId);
      return Promise.resolve();
    },
    showWhileOpen: () => undefined,
    onReminderTapped: () => () => undefined,
    openSettings: () => Promise.resolve(),
  };
  return { service, scheduled };
}

describe('planReminders', () => {
  test('fires the given minutes before the deadline, with the time and the board', () => {
    const [reminder] = planReminders([candidate()], NOW);

    expect(reminder?.fireAt.toISOString()).toBe(
      new Date('2026-05-18T09:45:00-03:00').toISOString(),
    );
    expect(reminder?.title).toBe('Enviar proposta');
    expect(reminder?.body).toBe('Hoje às 10:00 · Estúdio criativo');
  });

  test('says "Amanhã" when the reminder fires the day before', () => {
    const [reminder] = planReminders(
      [candidate({ dueAt: '2026-05-19T10:00:00-03:00', reminderMinutes: 1440 })],
      NOW,
    );

    expect(reminder?.body).toBe('Amanhã às 10:00 · Estúdio criativo');
  });

  test('drops reminders that already fired and keeps the nearest ones up to the limit', () => {
    const planned = planReminders(
      [
        candidate({ cardId: 'past', dueAt: '2026-05-18T08:10:00-03:00' }),
        candidate({ cardId: 'later', dueAt: '2026-05-20T10:00:00-03:00' }),
        candidate({ cardId: 'soon', dueAt: '2026-05-19T10:00:00-03:00' }),
        candidate({ cardId: 'latest', dueAt: '2026-05-25T10:00:00-03:00' }),
      ],
      NOW,
      2,
    );

    expect(planned.map((reminder) => reminder.cardId)).toEqual(['soon', 'later']);
  });
});

describe('diffReminders', () => {
  test('cancels what is gone or changed and schedules what is missing or changed', () => {
    const [kept, changed, added] = planReminders(
      [
        candidate({ cardId: 'kept', dueAt: '2026-05-19T10:00:00-03:00' }),
        candidate({ cardId: 'changed', dueAt: '2026-05-20T10:00:00-03:00' }),
        candidate({ cardId: 'added', dueAt: '2026-05-21T10:00:00-03:00' }),
      ],
      NOW,
    );
    const scheduled: ScheduledReminder[] = [
      { cardId: 'kept', fingerprint: reminderFingerprint(kept!) },
      { cardId: 'changed', fingerprint: 'old' },
      { cardId: 'removed', fingerprint: 'old' },
    ];

    const changes = diffReminders([kept!, changed!, added!], scheduled);

    expect(changes.cancel).toEqual(['changed', 'removed']);
    expect(changes.schedule.map((reminder) => reminder.cardId)).toEqual(['changed', 'added']);
  });
});

describe('syncReminders', () => {
  let repositories: TestRepositories;
  const future = '2099-05-18T10:00:00.000Z';

  beforeEach(() => {
    repositories = createTestRepositories();
  });

  async function seedCard(title: string, reminderMinutes: number | null = 15) {
    const { folder, todo } = await seedBoard(repositories);
    const card = await repositories.cards.create({ columnId: todo.id, title, dueAt: future });
    await repositories.cards.update(card.id, { reminderMinutes });
    return { folderId: folder.id, cardId: card.id };
  }

  function sync(service: NotificationService, isEnabled = true) {
    const reminders = createReminderRepository(repositories.database);
    return syncReminders(
      { reminders, notifications: service, isEnabled: () => Promise.resolve(isEnabled) },
      NOW,
    );
  }

  test('schedules active cards with a reminder and skips the others', async () => {
    const { cardId } = await seedCard('Com lembrete');
    await seedCard('Sem lembrete', null);
    const archived = await seedCard('Arquivado');
    await repositories.cards.update(archived.cardId, { archivedAt: NOW.toISOString() });
    const done = await seedCard('Concluído');
    await repositories.cards.update(done.cardId, { completedAt: NOW.toISOString() });
    const inArchivedFolder = await seedCard('Pasta arquivada');
    await archiveFolder(inArchivedFolder.folderId, repositories.folders);
    const { service, scheduled } = fakeNotifications();

    await sync(service);

    expect([...scheduled.keys()]).toEqual([cardId]);
  });

  test('cancels the reminder when the card loses its deadline', async () => {
    const { cardId } = await seedCard('Com lembrete');
    const { service, scheduled } = fakeNotifications();
    await sync(service);

    await repositories.cards.update(cardId, { dueAt: null });
    await sync(service);

    expect(scheduled.size).toBe(0);
  });

  test('cancels the scheduled reminder and schedules nothing when reminders are turned off', async () => {
    const { cardId } = await seedCard('Com lembrete');
    const { service, scheduled } = fakeNotifications();
    await sync(service);
    expect([...scheduled.keys()]).toEqual([cardId]);

    await sync(service, false);

    expect(scheduled.size).toBe(0);
  });

  test('does nothing without notification access', async () => {
    await seedCard('Com lembrete');
    const { service, scheduled } = fakeNotifications('denied');

    expect(await sync(service)).toBe(0);
    expect(scheduled.size).toBe(0);
  });
});
