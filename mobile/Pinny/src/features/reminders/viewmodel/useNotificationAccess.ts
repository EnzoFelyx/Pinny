import { useEffect, useState } from 'react';

import { type NotificationAccess, notificationService } from '../model/notificationService';

// Lê uma vez a permissão de notificações, para as folhas que salvam um prazo com lembrete:
// "undetermined" abre a folha que explica as notificações depois de salvar; "denied" mostra o
// aviso com "Abrir Ajustes". null = ainda lendo.
export function useNotificationAccess(): NotificationAccess | null {
  const [access, setAccess] = useState<NotificationAccess | null>(null);

  useEffect(() => {
    let isActive = true;
    notificationService
      .getAccess()
      .then((result) => {
        if (isActive) setAccess(result);
      })
      .catch((error: unknown) => {
        console.warn('Falha ao ler a permissão de notificações.', error);
      });
    return () => {
      isActive = false;
    };
  }, []);

  return access;
}
