import { attachments } from '@/db/schema';
import { createTestRepositories, seedBoard, type TestRepositories } from '@/test/testRepositories';

import { createDataRepository, type DataRepository } from './dataRepository';

let repositories: TestRepositories;
let data: DataRepository;

beforeEach(() => {
  repositories = createTestRepositories();
  data = createDataRepository(repositories.database);
});

async function seedContent() {
  const { todo } = await seedBoard(repositories);
  const card = await repositories.cards.create({ columnId: todo.id, title: 'Comprar pão' });
  const attachment = await repositories.attachments.add({
    cardId: card.id,
    uri: 'photos/a.jpg',
    thumbnailUri: 'photos/a-thumb.jpg',
  });
  await repositories.preferences.setText('userName', 'Ana');
  return { card, attachment };
}

describe('createDataRepository', () => {
  describe('readAll', () => {
    test('a new user gets every table empty', async () => {
      expect(await data.readAll()).toEqual({
        folders: [],
        boards: [],
        columns: [],
        cards: [],
        labels: [],
        cardLabels: [],
        checklistItems: [],
        attachments: [],
        templates: [],
      });
    });

    test('returns the content of every table', async () => {
      const { card } = await seedContent();

      const result = await data.readAll();

      expect(result.folders).toHaveLength(1);
      expect(result.boards).toHaveLength(1);
      expect(result.columns).toHaveLength(2);
      expect(result.cards.map((row) => row.id)).toEqual([card.id]);
      expect(result.attachments).toHaveLength(1);
    });

    test('exports attachments without the photo paths', async () => {
      const { card, attachment } = await seedContent();

      const { attachments: exported } = await data.readAll();

      expect(exported).toHaveLength(1);
      expect(Object.keys(exported[0] ?? {}).sort()).toEqual(
        ['cardId', 'caption', 'createdAt', 'id', 'isCover'].sort(),
      );
      expect(exported[0]).toMatchObject({ id: attachment.id, cardId: card.id });
    });
  });

  describe('listPhotoPaths', () => {
    test('is empty when there are no photos', async () => {
      expect(await data.listPhotoPaths()).toEqual([]);
    });

    test('returns the photo and the thumbnail of each attachment', async () => {
      const { card } = await seedContent();
      await repositories.attachments.add({
        cardId: card.id,
        uri: 'photos/b.jpg',
        thumbnailUri: 'photos/b-thumb.jpg',
      });

      const paths = await data.listPhotoPaths();

      expect([...paths].sort()).toEqual(
        ['photos/a.jpg', 'photos/a-thumb.jpg', 'photos/b.jpg', 'photos/b-thumb.jpg'].sort(),
      );
    });
  });

  describe('deleteAll', () => {
    test('empties every content table', async () => {
      await seedContent();

      await data.deleteAll();

      const result = await data.readAll();
      expect(Object.values(result).every((rows) => rows.length === 0)).toBe(true);
      expect(repositories.database.select().from(attachments).all()).toEqual([]);
    });

    test('also erases the preferences', async () => {
      await seedContent();
      await repositories.preferences.setFlag('calendarSync', true);

      await data.deleteAll();

      expect(await repositories.preferences.getText('userName')).toBeNull();
      expect(await repositories.preferences.getFlag('calendarSync')).toBe(false);
    });

    test('works on an empty database', async () => {
      await expect(data.deleteAll()).resolves.toBeUndefined();
    });
  });
});
