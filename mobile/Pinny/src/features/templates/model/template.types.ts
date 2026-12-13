import { z } from 'zod';

import { ARCHIVE_AFTER_DAYS_MAX, ARCHIVE_AFTER_DAYS_MIN } from '@/constants/limits';
import { LABEL_COLORS, PRIORITIES } from '@/db/schema';

// Cartão de um modelo: sem prazo (ficaria vencido no quadro novo), sem fotos e com os passos do
// checklist desmarcados. As etiquetas vão pelo nome (as do próprio modelo). Os campos além do
// título têm padrão: os modelos salvos antes dos cartões (2026-12-04) continuam válidos.
export const templateCardSchema = z.object({
  title: z.string().min(1),
  description: z.string().default(''),
  priority: z.enum(PRIORITIES).nullable().default(null),
  labels: z.array(z.string().min(1)).default([]),
  checklist: z.array(z.string().min(1)).default([]),
});

export type TemplateCard = z.infer<typeof templateCardSchema>;

// O que um modelo leva para o quadro novo: as colunas (com os cartões, nos prontos e nos salvos
// com "Incluir os cartões", e as automações) e as etiquetas. As automações têm padrão: os modelos
// salvos antes delas (etapa 11) continuam válidos. É o que fica gravado em JSON na coluna "content" dos
// modelos salvos.
export const templateContentSchema = z.object({
  columns: z
    .array(
      z.object({
        title: z.string().min(1),
        cards: z.array(templateCardSchema).default([]),
        isDone: z.boolean().default(false),
        autoCheckChecklist: z.boolean().default(false),
        archiveAfterDays: z
          .number()
          .int()
          .min(ARCHIVE_AFTER_DAYS_MIN)
          .max(ARCHIVE_AFTER_DAYS_MAX)
          .nullable()
          .default(null),
      }),
    )
    .min(1),
  labels: z.array(z.object({ name: z.string().min(1), color: z.enum(LABEL_COLORS) })).default([]),
});

export type TemplateContent = z.infer<typeof templateContentSchema>;

// Ícones dos modelos (a View troca cada um pelo ícone Lucide).
export type TemplateIcon = 'book' | 'calendar' | 'sparkles' | 'luggage' | 'columns';

export const READY_TEMPLATE_IDS = ['estudos', 'semana', 'projeto', 'viagem'] as const;
export type ReadyTemplateId = (typeof READY_TEMPLATE_IDS)[number];

// Modelo salvo pelo usuário (tabela "templates").
export interface SavedTemplate {
  id: string;
  title: string;
  content: TemplateContent;
  createdAt: string;
  updatedAt: string;
}
