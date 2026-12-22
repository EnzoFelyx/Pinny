import { createTestRepositories } from '@/test/testRepositories';

import { loadUserName, normalizeUserName, saveUserName, USER_NAME_MAX_LENGTH } from './userProfile';

describe('normalizeUserName', () => {
  test('trims the ends and collapses repeated spaces', () => {
    expect(normalizeUserName('  Ana   Maria ')).toBe('Ana Maria');
  });

  test('cuts the name at the max length', () => {
    const name = normalizeUserName('a'.repeat(USER_NAME_MAX_LENGTH + 10));

    expect(name).toHaveLength(USER_NAME_MAX_LENGTH);
  });

  test('does not leave a trailing space after cutting', () => {
    const raw = `${'a'.repeat(USER_NAME_MAX_LENGTH - 1)} bbb`;

    expect(normalizeUserName(raw)).toBe('a'.repeat(USER_NAME_MAX_LENGTH - 1));
  });

  test('returns null for empty text', () => {
    expect(normalizeUserName('')).toBeNull();
  });

  test('returns null for only spaces', () => {
    expect(normalizeUserName('   \t ')).toBeNull();
  });
});

describe('saveUserName and loadUserName', () => {
  test('a new user has no name', async () => {
    const { preferences } = createTestRepositories();

    expect(await loadUserName(preferences)).toBeNull();
  });

  test('saves the normalized name under userName and returns it', async () => {
    const { preferences } = createTestRepositories();

    const saved = await saveUserName(preferences, '  Ana   Maria ');

    expect(saved).toBe('Ana Maria');
    expect(await preferences.getText('userName')).toBe('Ana Maria');
    expect(await loadUserName(preferences)).toBe('Ana Maria');
  });

  test('empty text returns null and does not save', async () => {
    const { preferences } = createTestRepositories();

    const saved = await saveUserName(preferences, '   ');

    expect(saved).toBeNull();
    expect(await preferences.getText('userName')).toBeNull();
  });

  test('empty text keeps the name that was already saved', async () => {
    const { preferences } = createTestRepositories();
    await saveUserName(preferences, 'Ana');

    await saveUserName(preferences, '');

    expect(await loadUserName(preferences)).toBe('Ana');
  });
});
