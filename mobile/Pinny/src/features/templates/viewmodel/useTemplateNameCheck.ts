import { useCallback, useEffect, useState } from 'react';

import type { SavedTemplate } from '../model/template.types';
import { isTemplateNameTaken } from '../model/templateNames';
import { templateRepository } from '../model/templateRepository';

// Folhas "Salvar como modelo" e "Renomear modelo": avisa, enquanto o nome é digitado, se já existe
// um modelo com esse nome (o botão fica desligado). exceptId = o modelo que está sendo renomeado.
// isTakenNow confere de novo no banco, na hora de salvar.
export function useTemplateNameCheck(name: string, exceptId?: string) {
  const [saved, setSaved] = useState<readonly SavedTemplate[]>([]);

  useEffect(() => {
    let isActive = true;
    templateRepository
      .list()
      .then((templates) => {
        if (isActive) setSaved(templates);
      })
      .catch((error: unknown) => {
        console.warn('Falha ao carregar os modelos.', error);
      });
    return () => {
      isActive = false;
    };
  }, []);

  const isTakenNow = useCallback(
    async (title: string) => isTemplateNameTaken(title, await templateRepository.list(), exceptId),
    [exceptId],
  );

  return { isTaken: isTemplateNameTaken(name, saved, exceptId), isTakenNow };
}
