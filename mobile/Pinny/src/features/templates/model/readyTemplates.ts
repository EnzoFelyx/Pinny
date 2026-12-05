import type { LabelColor } from '@/features/card/model/card.types';
import { ptBR } from '@/i18n/pt-BR';

import {
  READY_TEMPLATE_IDS,
  type ReadyTemplateId,
  type TemplateContent,
  templateCardSchema,
  type TemplateIcon,
} from './template.types';

// Modelo pronto: vem com o app (os textos ficam em ptBR.templates.ready).
export interface ReadyTemplate {
  id: ReadyTemplateId;
  title: string;
  description: string;
  headline: string;
  details: string;
  icon: TemplateIcon;
  color: LabelColor;
  content: TemplateContent;
}

const appearance: Record<ReadyTemplateId, { icon: TemplateIcon; color: LabelColor }> = {
  estudos: { icon: 'book', color: 'lavender' },
  semana: { icon: 'calendar', color: 'mint' },
  projeto: { icon: 'sparkles', color: 'peach' },
  viagem: { icon: 'luggage', color: 'butter' },
};

function toReadyTemplate(id: ReadyTemplateId): ReadyTemplate {
  const { columns, ...texts } = ptBR.templates.ready[id];
  return {
    id,
    ...texts,
    ...appearance[id],
    content: {
      columns: columns.map((column) => ({
        title: column.title,
        cards: column.cards.map((title) => templateCardSchema.parse({ title })),
      })),
      labels: [],
    },
  };
}

// Na ordem da tela: Estudos, Tarefas da semana, Projeto pessoal e Viagem.
export const READY_TEMPLATES: readonly ReadyTemplate[] = READY_TEMPLATE_IDS.map(toReadyTemplate);

export function isReadyTemplateId(id: string): id is ReadyTemplateId {
  return (READY_TEMPLATE_IDS as readonly string[]).includes(id);
}

export function findReadyTemplate(id: string): ReadyTemplate | null {
  return READY_TEMPLATES.find((template) => template.id === id) ?? null;
}
