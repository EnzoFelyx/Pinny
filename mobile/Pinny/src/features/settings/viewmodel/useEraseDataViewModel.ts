import { router } from 'expo-router';
import { useCallback, useState } from 'react';

import { snackbarStore } from '@/features/feedback/model/snackbarStore';
import { ptBR } from '@/i18n/pt-BR';

import { eraseAllData } from '../model/dataErasure';
import { dataErasureDependencies } from '../model/dataErasureDependencies';

const text = ptBR.settings.erase;

// Folha de confirmação "Apagar todos os meus dados?" e tela de sucesso. Com a confirmação, apaga
// tudo (lembretes, calendário "Pinny", fotos, banco e histórico) e troca a folha pela tela de
// sucesso.
export function useEraseDataViewModel() {
  const [isErasing, setIsErasing] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const confirm = useCallback(async () => {
    setIsErasing(true);
    setErrorText(null);
    try {
      const { failed } = await eraseAllData(dataErasureDependencies);
      if (failed.includes('calendar')) snackbarStore.show(text.calendarWarning);
      else if (failed.length > 0) snackbarStore.show(text.leftoverWarning);
      router.replace('/settings/erase-done');
    } catch (error: unknown) {
      console.warn('Falha ao apagar os dados.', error);
      setErrorText(text.errorText);
      setIsErasing(false);
    }
  }, []);

  return {
    title: text.title,
    message: text.message,
    confirmLabel: text.confirm,
    cancelLabel: text.cancel,
    isErasing,
    errorText,
    confirm,
    cancel: useCallback(() => router.back(), []),
    // Topo da tela de sucesso: o mesmo da aba Ajustes (Figma).
    doneScreenTitle: ptBR.settings.title,
    doneScreenSubtitle: ptBR.settings.subtitle,
    doneTitle: text.doneTitle,
    doneMessage: text.doneMessage,
    goHomeLabel: text.goHome,
    // Fecha a pilha de telas e mostra a aba Início (onde o primeiro acesso pergunta o nome).
    goHome: useCallback(() => {
      router.dismissAll();
      router.navigate('/');
    }, []),
  };
}
