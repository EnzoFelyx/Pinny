import { createTestRepositories, type TestRepositories } from '@/test/testRepositories';

import {
  areRemindersEnabled,
  isShakeToUndoEnabled,
  setRemindersEnabled,
  setShakeToUndoEnabled,
} from './settingsPreferences';

let repositories: TestRepositories;

beforeEach(() => {
  repositories = createTestRepositories();
});

describe('reminders preference', () => {
  test('is enabled by default for a new user', async () => {
    expect(await areRemindersEnabled(repositories.preferences)).toBe(true);
  });

  test('turning off stores remindersDisabled and reads as disabled', async () => {
    await setRemindersEnabled(repositories.preferences, false);

    expect(await repositories.preferences.getFlag('remindersDisabled')).toBe(true);
    expect(await areRemindersEnabled(repositories.preferences)).toBe(false);
  });

  test('turning back on reads as enabled again', async () => {
    await setRemindersEnabled(repositories.preferences, false);

    await setRemindersEnabled(repositories.preferences, true);

    expect(await areRemindersEnabled(repositories.preferences)).toBe(true);
  });
});

describe('shake to undo preference', () => {
  test('is enabled by default for a new user', async () => {
    expect(await isShakeToUndoEnabled(repositories.preferences)).toBe(true);
  });

  test('turning off stores shakeToUndoDisabled and reads as disabled', async () => {
    await setShakeToUndoEnabled(repositories.preferences, false);

    expect(await repositories.preferences.getFlag('shakeToUndoDisabled')).toBe(true);
    expect(await isShakeToUndoEnabled(repositories.preferences)).toBe(false);
  });

  test('turning back on reads as enabled again', async () => {
    await setShakeToUndoEnabled(repositories.preferences, false);

    await setShakeToUndoEnabled(repositories.preferences, true);

    expect(await isShakeToUndoEnabled(repositories.preferences)).toBe(true);
  });

  test('does not affect the reminders preference', async () => {
    await setShakeToUndoEnabled(repositories.preferences, false);

    expect(await areRemindersEnabled(repositories.preferences)).toBe(true);
  });
});
