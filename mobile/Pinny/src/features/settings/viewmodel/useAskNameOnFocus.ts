import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';

import { openRoute } from '@/navigation/openRoute';

import { preferencesRepository } from '../model/preferencesRepository';
import { loadUserName } from '../model/userProfile';

// Sempre que a Início fica à frente sem nome guardado (primeiro acesso, ou depois de "Apagar todos
// os meus dados"), abre a janela que pergunta como chamar a pessoa. Lê o banco na hora, para não
// reabrir a janela com um nome que acabou de ser salvo.
export function useAskNameOnFocus(): void {
  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      loadUserName(preferencesRepository)
        .then((name) => {
          if (isActive && name === null) openRoute('/first-access');
        })
        .catch((error: unknown) => {
          console.warn('Falha ao ler o nome.', error);
        });
      return () => {
        isActive = false;
      };
    }, []),
  );
}
