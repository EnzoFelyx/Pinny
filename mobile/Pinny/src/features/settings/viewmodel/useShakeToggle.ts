import { useCallback, useEffect, useState } from 'react';

import { ptBR } from '@/i18n/pt-BR';

import { preferencesRepository } from '../model/preferencesRepository';
import { isShakeToUndoEnabled, setShakeToUndoEnabled } from '../model/settingsPreferences';

const text = ptBR.settings;

// Interruptor "Desfazer ao chacoalhar" (CLAUDE.md, seção 12, regra 15: o gesto pode ser
// desativado). Desligado, o aviso depois de uma ação traz o botão "Desfazer" (useUndoNotice).
export function useShakeToggle() {
  const [isOn, setIsOn] = useState(true);
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;
    isShakeToUndoEnabled(preferencesRepository)
      .then((enabled) => {
        if (isActive) setIsOn(enabled);
      })
      .catch((error: unknown) => {
        console.warn('Falha ao ler a opção de chacoalhar.', error);
      });
    return () => {
      isActive = false;
    };
  }, []);

  const change = useCallback(async (value: boolean) => {
    setErrorText(null);
    setIsOn(value);
    try {
      await setShakeToUndoEnabled(preferencesRepository, value);
    } catch (error: unknown) {
      console.warn('Falha ao salvar a opção de chacoalhar.', error);
      setIsOn(!value);
      setErrorText(ptBR.settings.notifications.errorText);
    }
  }, []);

  return { label: text.shake.label, hint: text.shake.hint, value: isOn, errorText, change };
}
