import type * as schema from '@/db/schema';

type Rows<T extends keyof typeof schema> = (typeof schema)[T] extends { $inferSelect: infer R }
  ? R[]
  : never;

// Tudo o que o usuário criou, como está no banco. Preferências e o vínculo com o calendário do
// iPhone ficam de fora (são do aparelho, não do conteúdo). As fotos não entram: só o registro
// (legenda e data); os arquivos continuam no aparelho.
export interface ExportedData {
  folders: Rows<'folders'>;
  boards: Rows<'boards'>;
  columns: Rows<'columns'>;
  cards: Rows<'cards'>;
  labels: Rows<'labels'>;
  cardLabels: Rows<'cardLabels'>;
  checklistItems: Rows<'checklistItems'>;
  attachments: Pick<
    Rows<'attachments'>[number],
    'id' | 'cardId' | 'caption' | 'isCover' | 'createdAt'
  >[];
  templates: Rows<'templates'>;
}

export interface ExportFile {
  app: string;
  appVersion: string;
  exportedAt: string;
  data: ExportedData;
}

export function buildExportFile(
  data: ExportedData,
  { appName, appVersion, now }: { appName: string; appVersion: string; now: Date },
): ExportFile {
  return { app: appName, appVersion, exportedAt: now.toISOString(), data };
}

export function serializeExport(file: ExportFile): string {
  return JSON.stringify(file, null, 2);
}

// "pinny-dados-2026-12-21.json" (a data do aparelho, não UTC, para bater com o dia da pessoa).
export function exportFileName(now: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `pinny-dados-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.json`;
}
