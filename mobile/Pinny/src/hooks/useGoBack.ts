import { router } from 'expo-router';
import { useCallback } from 'react';

// Volta para a tela anterior (botão de voltar das telas com topo próprio).
export function useGoBack(): () => void {
  return useCallback(() => router.back(), []);
}
