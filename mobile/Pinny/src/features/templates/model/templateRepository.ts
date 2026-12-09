import { desc, eq } from 'drizzle-orm';
import { createSelectSchema } from 'drizzle-zod';
import { z } from 'zod';

import { type Database, db } from '@/db/client';
import { templates } from '@/db/schema';
import { parseRow } from '@/db/validation';
import { createId } from '@/utils/id';
import { nowIso } from '@/utils/time';

import { type SavedTemplate, type TemplateContent, templateContentSchema } from './template.types';

const rowSchema = createSelectSchema(templates);

// A linha do banco com o JSON do conteúdo já lido e validado.
const savedTemplateSchema = rowSchema.transform((row, context) => {
  let content: unknown;
  try {
    content = JSON.parse(row.content);
  } catch {
    context.addIssue({ code: 'custom', message: 'Conteúdo do modelo não é JSON.' });
    return z.NEVER;
  }
  const parsed = templateContentSchema.safeParse(content);
  if (!parsed.success) {
    context.addIssue({ code: 'custom', message: parsed.error.message });
    return z.NEVER;
  }
  return { ...row, content: parsed.data };
});

export interface TemplateRepository {
  // Do modelo salvo mais recente para o mais antigo.
  list(): Promise<SavedTemplate[]>;
  getById(id: string): Promise<SavedTemplate | null>;
  create(title: string, content: TemplateContent): Promise<SavedTemplate>;
  rename(id: string, title: string): Promise<void>;
  remove(id: string): Promise<void>;
  // Recria o modelo igual (usado pelo "Desfazer").
  restore(template: SavedTemplate): Promise<void>;
}

function toRow(template: SavedTemplate) {
  return { ...template, content: JSON.stringify(template.content) };
}

export function createTemplateRepository(database: Database = db): TemplateRepository {
  return {
    async list() {
      const rows = database.select().from(templates).orderBy(desc(templates.createdAt)).all();
      return rows.map((row) => parseRow(savedTemplateSchema, row, 'templates'));
    },

    async getById(id) {
      const row = database.select().from(templates).where(eq(templates.id, id)).get();
      return row ? parseRow(savedTemplateSchema, row, 'templates') : null;
    },

    async create(title, content) {
      const now = nowIso();
      const template: SavedTemplate = {
        id: createId(),
        title,
        content: templateContentSchema.parse(content),
        createdAt: now,
        updatedAt: now,
      };
      database.insert(templates).values(toRow(template)).run();
      return template;
    },

    async rename(id, title) {
      database
        .update(templates)
        .set({ title, updatedAt: nowIso() })
        .where(eq(templates.id, id))
        .run();
    },

    async remove(id) {
      database.delete(templates).where(eq(templates.id, id)).run();
    },

    async restore(template) {
      database.insert(templates).values(toRow(template)).run();
    },
  };
}

export const templateRepository = createTemplateRepository();
