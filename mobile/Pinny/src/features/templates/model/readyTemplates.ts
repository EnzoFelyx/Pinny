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

interface ReadyAppearance {
  icon: TemplateIcon;
  color: LabelColor;
  // A última coluna é a de concluídos (automações, etapa 11)? "Viagem" não tem uma.
  endsDone: boolean;
}

const appearance: Record<ReadyTemplateId, ReadyAppearance> = {
  estudos: { icon: 'book', color: 'lavender', endsDone: true },
  semana: { icon: 'calendar', color: 'mint', endsDone: true },
  projeto: { icon: 'sparkles', color: 'peach', endsDone: true },
  viagem: { icon: 'luggage', color: 'butter', endsDone: false },
};

function toReadyTemplate(id: ReadyTemplateId): ReadyTemplate {
  const { columns, ...texts } = ptBR.templates.ready[id];
  const { endsDone, ...look } = appearance[id];
  return {
    id,
    ...texts,
    ...look,
    content: {
      columns: columns.map((column, index) => ({
        title: column.title,
        cards: column.cards.map((title) => templateCardSchema.parse({ title })),
        isDone: endsDone && index === columns.length - 1,
        autoCheckChecklist: false,
        archiveAfterDays: null,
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
