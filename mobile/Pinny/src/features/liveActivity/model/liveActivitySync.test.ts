import { createTestRepositories, seedBoard, type TestRepositories } from '@/test/testRepositories';
import { archiveFolder } from '@/features/folders/model/folderArchive';

import type { LiveActivityCandidate, LiveActivityContent } from './liveActivityPlan';
import type { LiveActivityRepository } from './liveActivityRepository';
import { createLiveActivityRepository } from './liveActivityRepository';
import type { LiveActivityService } from './liveActivityService';
import { syncLiveActivity } from './liveActivitySync';

const NOW = new Date('2026-05-18T08:00:00-03:00');
const SOON = '2026-05-18T10:00:00-03:00';

// Serviço de mentira: guarda as Live Activities "rodando" e a ordem das chamadas.
function fakeService(available = true, running: string[] = []) {
  const state = { running: [...running], calls: [] as string[] };
  const service: LiveActivityService = {
    isAvailable: () => Promise.resolve(available),
    listCardIds: () => Promise.resolve([...state.running]),
    start: (content: LiveActivityContent) => {
      state.calls.push(`start:${content.cardId}`);
      state.running.push(content.cardId);
      return Promise.resolve();
    },
    update: (content: LiveActivityContent) => {
      state.calls.push(`update:${content.cardId}`);
      return Promise.resolve();
    },
    endAll: () => {
      state.calls.push('endAll');
      state.running = [];
      return Promise.resolve();
    },
  };
  return { service, state };
}

function candidate(overrides: Partial<LiveActivityCandidate> = {}): LiveActivityCandidate {
  return {
    cardId: 'card-1',
    title: 'Enviar proposta',
    dueAt: SOON,
    completedAt: null,
    columnTitle: 'Pendentes',
    checklistDone: 0,
    checklistTotal: 0,
    ...overrides,
  };
}

function staticCards(candidates: LiveActivityCandidate[]): LiveActivityRepository {
  return { listCandidates: () => Promise.resolve(candidates) };
}

describe('syncLiveActivity with a fake repository', () => {
  test('does nothing when Live Activities are unavailable', async () => {
    const { service, state } = fakeService(false, ['old']);
    const listCandidates = jest.fn(() => Promise.resolve([candidate()]));

    await syncLiveActivity({ cards: { listCandidates }, activities: service }, NOW);

    expect(state.calls).toEqual([]);
    expect(listCandidates).not.toHaveBeenCalled();
  });

  test('does nothing when there is no card due soon and nothing is running', async () => {
    const { service, state } = fakeService();

    await syncLiveActivity({ cards: staticCards([]), activities: service }, NOW);

    expect(state.calls).toEqual([]);
  });

  test('ends the running activity when no card is due soon anymore', async () => {
    const { service, state } = fakeService(true, ['card-1']);

    await syncLiveActivity(
      {
        cards: staticCards([candidate({ dueAt: '2026-05-30T10:00:00-03:00' })]),
        activities: service,
      },
      NOW,
    );

    expect(state.calls).toEqual(['endAll']);
    expect(state.running).toEqual([]);
  });

  test('starts the activity when none is running', async () => {
    const { service, state } = fakeService();

    await syncLiveActivity({ cards: staticCards([candidate()]), activities: service }, NOW);

    expect(state.calls).toEqual(['start:card-1']);
  });

  test('updates, without starting another, when the same card is already running', async () => {
    const { service, state } = fakeService(true, ['card-1']);

    await syncLiveActivity({ cards: staticCards([candidate()]), activities: service }, NOW);

    expect(state.calls).toEqual(['update:card-1']);
  });

  test('ends the running activity and then starts the new one when another card is running', async () => {
    const { service, state } = fakeService(true, ['old-card']);

    await syncLiveActivity({ cards: staticCards([candidate()]), activities: service }, NOW);

    expect(state.calls).toEqual(['endAll', 'start:card-1']);
    expect(state.running).toEqual(['card-1']);
  });

  test('restarts from scratch when more than one activity is running, even with the right card among them', async () => {
    const { service, state } = fakeService(true, ['card-1', 'old-card']);

    await syncLiveActivity({ cards: staticCards([candidate()]), activities: service }, NOW);

    expect(state.calls).toEqual(['endAll', 'start:card-1']);
    expect(state.running).toEqual(['card-1']);
  });

  test('is idempotent: a second sync only updates', async () => {
    const { service, state } = fakeService();
    const dependencies = { cards: staticCards([candidate()]), activities: service };

    await syncLiveActivity(dependencies, NOW);
    await syncLiveActivity(dependencies, NOW);

    expect(state.calls).toEqual(['start:card-1', 'update:card-1']);
  });
});

describe('syncLiveActivity with the real repository', () => {
  let repositories: TestRepositories;

  beforeEach(() => {
    repositories = createTestRepositories();
  });

  async function seedCard() {
    const { folder, todo } = await seedBoard(repositories);
    const card = await repositories.cards.create({
      columnId: todo.id,
      title: 'Enviar proposta',
      dueAt: SOON,
    });
    return { folderId: folder.id, cardId: card.id, columnId: todo.id };
  }

  async function sync(service: LiveActivityService) {
    await syncLiveActivity(
      { cards: createLiveActivityRepository(repositories.database), activities: service },
      NOW,
    );
  }

  test('does nothing for a user with no data', async () => {
    const { service, state } = fakeService();

    await sync(service);

    expect(state.calls).toEqual([]);
  });

  test('starts the activity for a card due soon', async () => {
    const { cardId } = await seedCard();
    const { service, state } = fakeService();

    await sync(service);

    expect(state.calls).toEqual([`start:${cardId}`]);
  });

  test('ends the activity when the card is completed', async () => {
    const { cardId } = await seedCard();
    const { service, state } = fakeService();
    await sync(service);

    await repositories.cards.update(cardId, { completedAt: NOW.toISOString() });
    await sync(service);

    expect(state.running).toEqual([]);
    expect(state.calls).toEqual([`start:${cardId}`, 'endAll']);
  });

  test('ends the activity when the card is deleted', async () => {
    const { cardId } = await seedCard();
    const { service, state } = fakeService();
    await sync(service);

    await repositories.cards.remove(cardId);
    await sync(service);

    expect(state.running).toEqual([]);
  });

  test('ends the activity when the card is archived', async () => {
    const { cardId } = await seedCard();
    const { service, state } = fakeService();
    await sync(service);

    await repositories.cards.update(cardId, { archivedAt: NOW.toISOString() });
    await sync(service);

    expect(state.running).toEqual([]);
  });

  test('ends the activity when the card loses its deadline', async () => {
    const { cardId } = await seedCard();
    const { service, state } = fakeService();
    await sync(service);

    await repositories.cards.update(cardId, { dueAt: null });
    await sync(service);

    expect(state.running).toEqual([]);
  });

  test('ends the activity when the card folder is archived', async () => {
    const { folderId } = await seedCard();
    const { service, state } = fakeService();
    await sync(service);

    await archiveFolder(folderId, repositories.folders);
    await sync(service);

    expect(state.running).toEqual([]);
  });

  test('switches to the nearest card when a nearer deadline appears', async () => {
    const { cardId, columnId } = await seedCard();
    const { service, state } = fakeService();
    await sync(service);

    const nearer = await repositories.cards.create({
      columnId,
      title: 'Mais urgente',
      dueAt: '2026-05-18T09:00:00-03:00',
    });
    await sync(service);

    expect(state.calls).toEqual([`start:${cardId}`, 'endAll', `start:${nearer.id}`]);
  });
});
