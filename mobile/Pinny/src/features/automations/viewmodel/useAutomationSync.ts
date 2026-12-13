import { useDataSync } from '@/hooks/useDataSync';

import { automationRepository } from '../model/automationRepository';

const archiveNow = () => automationRepository.archiveExpired(new Date());

// "Arquivar concluídos após X dias": ao abrir o app, ao voltar do segundo plano e a cada mudança no
// banco, arquiva os concluídos que passaram do prazo. Sem histórico nem aviso (decisão do autor,
// 2026-12-12): o cartão fica em Arquivados, onde dá para desarquivar.
export function useAutomationSync(): void {
  useDataSync(archiveNow, 'Falha ao arquivar os cartões concluídos.');
}
