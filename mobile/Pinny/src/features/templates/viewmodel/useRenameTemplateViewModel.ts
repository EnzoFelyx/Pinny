import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';

import { ptBR } from '@/i18n/pt-BR';

import { templateRepository } from '../model/templateRepository';
import { useTemplateNameCheck } from './useTemplateNameCheck';

// Folha "Renomear modelo", aberta pelo "…" de um modelo salvo.
export function useRenameTemplateViewModel(templateId: string) {
  const [name, setName] = useState('');
  const [errorText, setErrorText] = useState<string | null>(null);
  const { isTaken: isNameTaken, isTakenNow: isNameTakenNow } = useTemplateNameCheck(
    name,
    templateId,
  );

  useEffect(() => {
    let isActive = true;
    templateRepository
      .getById(templateId)
      .then((template) => {
        if (isActive && template) setName(template.title);
      })
      .catch((error: unknown) => {
        console.warn('Falha ao carregar o modelo.', error);
        if (isActive) setErrorText(ptBR.common.loadError);
      });
    return () => {
      isActive = false;
    };
  }, [templateId]);

  const save = useCallback(async () => {
    const title = name.trim();
    if (!title) return;
    try {
      if (await isNameTakenNow(title)) {
        setErrorText(ptBR.templates.saveFromBoard.nameTaken);
        return;
      }
      await templateRepository.rename(templateId, title);
      router.back();
    } catch (error: unknown) {
      console.warn('Falha ao renomear o modelo.', error);
      setErrorText(ptBR.common.saveError);
    }
  }, [templateId, name, isNameTakenNow]);

  return {
    name,
    errorText: isNameTaken ? ptBR.templates.saveFromBoard.nameTaken : errorText,
    canSave: name.trim().length > 0 && !isNameTaken,
    changeName: setName,
    save,
  };
}
