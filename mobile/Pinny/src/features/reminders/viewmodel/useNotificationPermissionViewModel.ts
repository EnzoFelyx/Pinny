import { router } from 'expo-router';
import { useCallback, useState } from 'react';

import { notificationService } from '../model/notificationService';

// Folha que explica as notificações antes do pedido do sistema. "Continuar" mostra o pedido e
// fecha a folha; liberadas, o agendador coloca os lembretes na próxima sincronização (ao voltar
// à frente). "Agora não" só fecha: o lembrete fica salvo no cartão e o app continua funcionando.
export function useNotificationPermissionViewModel() {
  const [isAsking, setIsAsking] = useState(false);

  const allow = useCallback(async () => {
    setIsAsking(true);
    try {
      await notificationService.requestAccess();
    } catch (error: unknown) {
      console.warn('Falha ao pedir a permissão de notificações.', error);
    }
    router.back();
  }, []);

  return { isAsking, allow, dismiss: router.back };
}
