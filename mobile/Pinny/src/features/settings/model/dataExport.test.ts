import { buildExportFile, type ExportedData, exportFileName, serializeExport } from './dataExport';

const emptyData: ExportedData = {
  folders: [],
  boards: [],
  columns: [],
  cards: [],
  labels: [],
  cardLabels: [],
  checklistItems: [],
  attachments: [],
  templates: [],
};

describe('buildExportFile', () => {
  test('returns the app info, the ISO export time and the data', () => {
    const now = new Date('2026-12-05T15:30:00.000Z');

    const file = buildExportFile(emptyData, { appName: 'Pinny', appVersion: '1.2.3', now });

    expect(file).toEqual({
      app: 'Pinny',
      appVersion: '1.2.3',
      exportedAt: '2026-12-05T15:30:00.000Z',
      data: emptyData,
    });
  });
});

describe('serializeExport', () => {
  test('produces indented JSON that parses back to the same file', () => {
    const file = buildExportFile(emptyData, {
      appName: 'Pinny',
      appVersion: '1.0.0',
      now: new Date('2026-12-05T10:00:00.000Z'),
    });

    const json = serializeExport(file);

    expect(json).toContain('\n  "app": "Pinny"');
    expect(JSON.parse(json)).toEqual(file);
  });
});

describe('exportFileName', () => {
  test('uses the local date with zero padded month and day', () => {
    expect(exportFileName(new Date(2026, 11, 5))).toBe('pinny-dados-2026-12-05.json');
  });

  test('pads a single digit month', () => {
    expect(exportFileName(new Date(2026, 0, 31))).toBe('pinny-dados-2026-01-31.json');
  });
});
