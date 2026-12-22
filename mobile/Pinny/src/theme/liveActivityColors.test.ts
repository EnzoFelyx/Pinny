import { readFileSync } from 'fs';
import { join } from 'path';

import { colors, type ColorToken } from './colors';

const SWIFT_FILE = join(process.cwd(), 'modules/live-activity/extension/LiveActivityColors.swift');
const EXPECTED_TOKENS: ColorToken[] = [
  'surface',
  'textPrimary',
  'textSecondary',
  'primary',
  'border',
  'butter',
  'peach',
];

const source = readFileSync(SWIFT_FILE, 'utf8');

// "// colors.surface" na linha de cima e "static let x = Color(hex: 0xFFFEFB)" na de baixo.
const mirrored = [
  ...source.matchAll(
    /\/\/ colors\.(\w+)\s*\n\s*static let \w+ = Color\(hex: 0x([0-9A-Fa-f]{6})\)/g,
  ),
].map(([, token, hex]) => ({ token: token as string, hex: (hex as string).toUpperCase() }));

describe('LiveActivityColors.swift mirrors src/theme/colors.ts', () => {
  test('mirrors exactly the expected tokens', () => {
    expect(mirrored.map((item) => item.token).sort()).toEqual([...EXPECTED_TOKENS].sort());
  });

  test.each(EXPECTED_TOKENS)('the hex of "%s" equals the theme token', (token) => {
    const entry = mirrored.find((item) => item.token === token);

    expect(entry?.hex).toBe(colors[token].replace('#', '').toUpperCase());
  });

  test('has no color literal beyond the commented tokens', () => {
    const hexArguments = source.match(/Color\(hex:\s*0x[0-9A-Fa-f]+\)/g) ?? [];

    expect(hexArguments).toHaveLength(mirrored.length);
    expect(source).not.toMatch(/#[0-9A-Fa-f]{3,8}\b/);
    expect(source).not.toMatch(/Color\((red|white|black)|\.(white|black|red)\b/);
  });
});
