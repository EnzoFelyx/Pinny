import { router } from 'expo-router';
import { useCallback, useState } from 'react';

import { speechService } from '../model/speechService';
import { microphonePermissionSignal } from './microphonePermissionSignal';

// Folha que explica o microfone antes do pedido do iOS (CLAUDE.md, regra 6). "Continuar" mostra
// o pedido, fecha a folha e avisa a tela de voz (liberado, ela começa a ouvir). "Agora não" só
// fecha: a tela continua, e dá para escrever o cartão.
export function useMicrophonePermissionViewModel() {
  const [isAsking, setIsAsking] = useState(false);

  const allow = useCallback(async () => {
    setIsAsking(true);
    let isGranted = false;
    try {
      isGranted = await speechService.requestAccess();
    } catch (error: unknown) {
      console.warn('Falha ao pedir a permissão do microfone.', error);
    }
    router.back();
    microphonePermissionSignal.emit(isGranted);
  }, []);

  return { isAsking, allow, dismiss: router.back };
}
