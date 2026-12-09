import type { LabelColor } from '@/features/card/model/card.types';
import { ptBR } from '@/i18n/pt-BR';

import type { ReadyTemplate } from '../model/readyTemplates';
import type { SavedTemplate, TemplateContent, TemplateIcon } from '../model/template.types';

const text = ptBR.templates;
// Os modelos salvos não têm ícone nem cor próprios: usam as colunas em lavanda.
const SAVED_ICON: TemplateIcon = 'columns';
const SAVED_COLOR: LabelColor = 'lavender';
// Cada coluna da prévia ganha um acento, na ordem (como no Figma).
const PREVIEW_TONES: readonly LabelColor[] = ['lavender', 'mint', 'butter', 'babyBlue', 'peach'];
// Cartões à mostra por coluna da prévia: um modelo salvo de um quadro cheio teria dezenas.
const PREVIEW_CARDS_PER_COLUMN = 4;

// Linha de um modelo na aba Modelos.
export interface TemplateItem {
  id: string;
  title: string;
  description: string;
  icon: TemplateIcon;
  color: LabelColor;
  accessibilityLabel: string;
}

export interface PreviewColumn {
  key: string;
  title: string;
  cards: { key: string; title: string }[];
  // "+8 cartões" quando a coluna tem mais do que cabe na prévia.
  moreText: string | null;
  tone: LabelColor;
  accessibilityLabel: string;
}

// Tudo o que a prévia mostra, igual para os prontos e os salvos.
export interface TemplatePreview {
  title: string;
  headline: string;
  details: string;
  icon: TemplateIcon;
  color: LabelColor;
  columns: PreviewColumn[];
  labels: { key: string; name: string; color: LabelColor }[];
  content: TemplateContent;
}

export function savedSummary(content: TemplateContent): string {
  const cards = content.columns.reduce((total, column) => total + column.cards.length, 0);
  return text.savedSummary(content.columns.length, cards, content.labels.length);
}

export function toReadyItem(template: ReadyTemplate): TemplateItem {
  return {
    id: template.id,
    title: template.title,
    description: template.description,
    icon: template.icon,
    color: template.color,
    accessibilityLabel: text.openTemplateA11y(template.title),
  };
}

export function toSavedItem(template: SavedTemplate): TemplateItem {
  return {
    id: template.id,
    title: template.title,
    description: savedSummary(template.content),
    icon: SAVED_ICON,
    color: SAVED_COLOR,
    accessibilityLabel: `${text.openTemplateA11y(template.title)}, ${savedSummary(template.content)}`,
  };
}

function toPreviewColumns(content: TemplateContent): PreviewColumn[] {
  return content.columns.map((column, index) => {
    const shown = column.cards.slice(0, PREVIEW_CARDS_PER_COLUMN).map((card) => card.title);
    const hidden = column.cards.length - shown.length;
    return {
      key: `${index}-${column.title}`,
      title: column.title,
      cards: shown.map((title, cardIndex) => ({ key: `${cardIndex}`, title })),
      moreText: hidden > 0 ? text.preview.moreCards(hidden) : null,
      tone: PREVIEW_TONES[index % PREVIEW_TONES.length] ?? SAVED_COLOR,
      accessibilityLabel: text.preview.columnA11y(column.title, shown, hidden),
    };
  });
}

function toPreviewLabels(content: TemplateContent) {
  return content.labels.map((label, index) => ({ key: `${index}`, ...label }));
}

export function readyPreview(template: ReadyTemplate): TemplatePreview {
  return {
    title: template.title,
    headline: template.headline,
    details: template.details,
    icon: template.icon,
    color: template.color,
    columns: toPreviewColumns(template.content),
    labels: toPreviewLabels(template.content),
    content: template.content,
  };
}

export function savedPreview(template: SavedTemplate): TemplatePreview {
  return {
    title: template.title,
    headline: text.savedHeadline,
    details: savedSummary(template.content),
    icon: SAVED_ICON,
    color: SAVED_COLOR,
    columns: toPreviewColumns(template.content),
    labels: toPreviewLabels(template.content),
    content: template.content,
  };
}
