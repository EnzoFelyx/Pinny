import { z } from 'zod';

import { PRIORITIES } from '@/db/schema';

// Cartão que a fala preencheu, ainda sem salvar: vira a prévia com "Confirmar" e "Editar".
// Validado pelo Zod antes da prévia, venha das regras ou da IA da Apple (dado externo).
export const cardDraftSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(2000),
  // ISO 8601 em UTC; null = sem prazo.
  dueAt: z.iso.datetime().nullable(),
  priority: z.enum(PRIORITIES).nullable(),
  columnId: z.string().min(1),
});

export type CardDraft = z.infer<typeof cardDraftSchema>;

export interface DraftColumn {
  id: string;
  title: string;
}

// O que a interpretação precisa além da frase: o momento de agora (para "amanhã" e "às 14h"),
// as colunas do quadro e a coluna de onde a voz foi aberta (o padrão).
export interface DraftContext {
  now: Date;
  columns: readonly DraftColumn[];
  columnId: string;
}

// Quem transforma a frase no rascunho: a IA da Apple no aparelho ou as regras.
export interface CardInterpreter {
  interpret(text: string, context: DraftContext): Promise<CardDraft>;
}
