import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { subscribeToDataChanges } from '@/db/changes';
import { preferencesRepository } from '@/features/settings/model/preferencesRepository';
import { isShakeToUndoEnabled } from '@/features/settings/model/settingsPreferences';

import { shakeService } from '../model/shakeService';

// O aparelho permite o chacoalhar e o usuário não o desligou em Ajustes do Pinny.
async function canShakeToUndo(): Promise<boolean> {
  const [isDeviceReady, isAppEnabled] = await Promise.all([
    shakeService.isAvailable(),
    isShakeToUndoEnabled(preferencesRepository),
  ]);
  return isDeviceReady && isAppEnabled;
}

// Se o chacoalhar pode desfazer agora. Relido ao voltar para o app (a pessoa pode ter mudado o
// "Agitar para Desfazer" nos Ajustes do iPhone) e quando o banco muda (o interruptor "Desfazer ao
// chacoalhar" dos Ajustes do Pinny). null = ainda verificando.
export function useShakeAvailability(): boolean | null {
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);

  useEffect(() => {
    let isActive = true;
    const check = () => {
      canShakeToUndo()
        .then((available) => {
          if (isActive) setIsAvailable(available);
        })
        .catch((error: unknown) => {
          console.warn('Não foi possível verificar o chacoalhar.', error);
          if (isActive) setIsAvailable(false);
        });
    };

    check();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') check();
    });
    const unsubscribe = subscribeToDataChanges(check);
    return () => {
      isActive = false;
      unsubscribe();
      subscription.remove();
    };
  }, []);

  return isAvailable;
}
