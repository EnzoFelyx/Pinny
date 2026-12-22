import {
  type CalendarSyncDependencies,
  turnOffCalendarSync,
} from '@/features/calendarSync/model/calendarSync';
import type { LiveActivityService } from '@/features/liveActivity/model/liveActivityService';
import type { NotificationService } from '@/features/reminders/model/notificationService';

import type { DataRepository } from './dataRepository';
import type { PhotoFileEraser } from './fileServices';

export interface DataErasureDependencies {
  data: DataRepository;
  photos: PhotoFileEraser;
  notifications: Pick<NotificationService, 'listScheduled' | 'cancel'>;
  calendar: CalendarSyncDependencies;
  // Live Activity da tela bloqueada.
  liveActivity: Pick<LiveActivityService, 'endAll'>;
  // Esvazia o histórico de desfazer (que só vive em memória).
  clearHistory: () => void;
}

// O que não deu para limpar fora do banco. O banco é sempre esvaziado.
export interface ErasureResult {
  failed: ('calendar' | 'reminders' | 'liveActivity' | 'photos')[];
}

// "Apagar todos os meus dados" (CLAUDE.md, seção 12, regra 20): cancela os lembretes agendados,
// encerra a Live Activity da tela bloqueada,
// apaga o calendário "Pinny" do iPhone com os eventos, esvazia o banco (inclusive o nome e as
// preferências), o histórico de desfazer e, por último, as fotos. Uma etapa que falha (ex.:
// calendário sem acesso) é registrada e não impede as outras: o que está no banco do app tem de
// sumir sempre.
export async function eraseAllData({
  data,
  photos,
  notifications,
  calendar,
  liveActivity,
  clearHistory,
}: DataErasureDependencies): Promise<ErasureResult> {
  const failed: ErasureResult['failed'] = [];
  const attempt = async (step: ErasureResult['failed'][number], task: () => Promise<void>) => {
    try {
      await task();
    } catch (error: unknown) {
      console.warn(`Falha ao apagar os dados (${step}).`, error);
      failed.push(step);
    }
  };

  // Antes de esvaziar o banco: o calendário e as fotos são achados por ele.
  const photoPaths = await data.listPhotoPaths();
  await attempt('reminders', async () => {
    for (const { cardId } of await notifications.listScheduled()) {
      await notifications.cancel(cardId);
    }
  });
  await attempt('liveActivity', () => liveActivity.endAll());
  await attempt('calendar', () => turnOffCalendarSync(calendar, true));

  // As fotos só saem depois do banco: se esvaziá-lo falhar, nenhum cartão fica com foto sumida.
  await data.deleteAll();
  clearHistory();
  await attempt('photos', () => photos.deleteAll(photoPaths));
  return { failed };
}
