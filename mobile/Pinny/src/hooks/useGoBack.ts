import { router } from 'expo-router';
import { useCallback } from 'react';

// Volta para a tela anterior (botão de voltar das telas com topo próprio). Quando o app abriu direto
// nesta tela (ex.: toque na Live Activity com o app fechado), não há anterior: vai para a Início.
export function useGoBack(): () => void {
  return useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/');
  }, []);
}
