import { useEffect, useState } from 'react';

import { subscribeToDataChanges } from '@/db/changes';
import { ptBR } from '@/i18n/pt-BR';

import type { SavedTemplate } from '../model/template.types';
import { templateRepository } from '../model/templateRepository';

// Modelos salvos, do mais recente para o mais antigo. Recarrega quando o banco muda.
// null = ainda carregando.
export function useSavedTemplates() {
  const [templates, setTemplates] = useState<SavedTemplate[] | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;
    const reload = () => {
      templateRepository
        .list()
        .then((result) => {
          if (!isActive) return;
          setTemplates(result);
          setErrorText(null);
        })
        .catch((error: unknown) => {
          console.warn('Falha ao carregar os modelos.', error);
          if (isActive) setErrorText(ptBR.common.loadError);
        });
    };
    reload();
    const unsubscribe = subscribeToDataChanges(reload);
    return () => {
      isActive = false;
      unsubscribe();
    };
  }, []);

  return { templates, errorText };
}
