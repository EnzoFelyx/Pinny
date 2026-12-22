import { useCallback, useRef, useState } from 'react';

import { useGoBack } from '@/hooks/useGoBack';
import { ptBR } from '@/i18n/pt-BR';

import { preferencesRepository } from '../model/preferencesRepository';
import { normalizeUserName, saveUserName, USER_NAME_MAX_LENGTH } from '../model/userProfile';

const text = ptBR.settings.firstAccess;

// Primeiro acesso: pergunta como chamar a pessoa (nome ou apelido, só no aparelho).
export function useFirstAccessViewModel() {
  const [draft, setDraft] = useState('');
  const [errorText, setErrorText] = useState<string | null>(null);
  const close = useGoBack();

  // Botão e "Ok" do teclado enviam: um segundo envio com o primeiro em andamento é ignorado (senão
  // o voltar rodaria duas vezes).
  const isSaving = useRef(false);

  const submit = useCallback(async () => {
    if (isSaving.current) return;
    isSaving.current = true;
    setErrorText(null);
    try {
      if ((await saveUserName(preferencesRepository, draft)) !== null) close();
    } catch (error: unknown) {
      console.warn('Falha ao salvar o nome.', error);
      setErrorText(ptBR.common.saveError);
    } finally {
      isSaving.current = false;
    }
  }, [draft, close]);

  return {
    title: text.title,
    message: text.message,
    fieldLabel: text.field,
    submitLabel: text.submit,
    draft,
    maxLength: USER_NAME_MAX_LENGTH,
    canSubmit: normalizeUserName(draft) !== null,
    errorText,
    changeDraft: setDraft,
    submit,
  };
}
