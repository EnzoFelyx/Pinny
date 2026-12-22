import { type Database, db } from '@/db/client';
import {
  attachments,
  boards,
  calendarEvents,
  cardLabels,
  cards,
  checklistItems,
  columns,
  folders,
  labels,
  preferences,
  templates,
} from '@/db/schema';

import type { ExportedData } from './dataExport';

// Leitura e apagamento em massa de tudo o que o usuário guardou (Ajustes: "Exportar dados" e
// "Apagar todos os meus dados").
export interface DataRepository {
  readAll(): Promise<ExportedData>;
  // Caminhos (relativos à pasta do app) das fotos e miniaturas anexadas.
  listPhotoPaths(): Promise<string[]>;
  // Esvazia todas as tabelas, inclusive as preferências (nome, opções, vínculo com o calendário).
  deleteAll(): Promise<void>;
}

export function createDataRepository(database: Database = db): DataRepository {
  return {
    async readAll() {
      return {
        folders: database.select().from(folders).all(),
        boards: database.select().from(boards).all(),
        columns: database.select().from(columns).all(),
        cards: database.select().from(cards).all(),
        labels: database.select().from(labels).all(),
        cardLabels: database.select().from(cardLabels).all(),
        checklistItems: database.select().from(checklistItems).all(),
        attachments: database
          .select({
            id: attachments.id,
            cardId: attachments.cardId,
            caption: attachments.caption,
            isCover: attachments.isCover,
            createdAt: attachments.createdAt,
          })
          .from(attachments)
          .all(),
        templates: database.select().from(templates).all(),
      };
    },

    async listPhotoPaths() {
      const rows = database
        .select({ uri: attachments.uri, thumbnailUri: attachments.thumbnailUri })
        .from(attachments)
        .all();
      return rows.flatMap((row) => [row.uri, row.thumbnailUri]);
    },

    async deleteAll() {
      // Filhos antes dos pais, para não depender só da cascata.
      // Numa transação: ou apaga tudo, ou nada.
      database.transaction((tx) => {
        tx.delete(cardLabels).run();
        tx.delete(checklistItems).run();
        tx.delete(attachments).run();
        tx.delete(cards).run();
        tx.delete(labels).run();
        tx.delete(columns).run();
        tx.delete(boards).run();
        tx.delete(folders).run();
        tx.delete(templates).run();
        tx.delete(calendarEvents).run();
        tx.delete(preferences).run();
      });
    },
  };
}

export const dataRepository = createDataRepository();
