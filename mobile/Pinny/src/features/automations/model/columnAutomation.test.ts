import { makeColumn } from '@/test/factories';

import {
  activeArchiveDays,
  archiveCutoff,
  archiveDayOptions,
  checksChecklistOnEnter,
  completedAtOnEnter,
  isValidArchiveDays,
} from './columnAutomation';

const NOW = '2026-12-12T12:00:00.000Z';

describe('completedAtOnEnter', () => {
  test('a card entering the done column is completed now', () => {
    expect(completedAtOnEnter(null, { isDone: true }, NOW)).toBe(NOW);
  });

  test('keeps the original completion date when it was already completed', () => {
    expect(completedAtOnEnter('2026-12-01T10:00:00.000Z', { isDone: true }, NOW)).toBe(
      '2026-12-01T10:00:00.000Z',
    );
  });

  test('a card leaving the done column is no longer completed', () => {
    expect(completedAtOnEnter('2026-12-01T10:00:00.000Z', { isDone: false }, NOW)).toBeNull();
  });
});

describe('rules', () => {
  test('the checklist rule only works in a done column', () => {
    expect(checksChecklistOnEnter(makeColumn({ isDone: true, autoCheckChecklist: true }))).toBe(
      true,
    );
    expect(checksChecklistOnEnter(makeColumn({ isDone: false, autoCheckChecklist: true }))).toBe(
      false,
    );
  });

  test('the archive rule only works in a done column', () => {
    expect(activeArchiveDays(makeColumn({ isDone: true, archiveAfterDays: 7 }))).toBe(7);
    expect(activeArchiveDays(makeColumn({ isDone: false, archiveAfterDays: 7 }))).toBeNull();
  });

  test('the cutoff is the given number of days before now', () => {
    expect(archiveCutoff(7, new Date(NOW))).toBe('2026-12-05T12:00:00.000Z');
  });

  test('accepts from 1 to 30 whole days', () => {
    expect([0, 1, 30, 31, 2.5].map(isValidArchiveDays)).toEqual([false, true, true, false, false]);
    expect(archiveDayOptions()).toHaveLength(30);
    expect(archiveDayOptions()[0]).toBe(1);
  });
});
