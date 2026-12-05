import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';

import { subscribeToDataChanges } from '@/db/changes';
import { ptBR } from '@/i18n/pt-BR';
import { openRoute } from '@/navigation/openRoute';

import { findReadyTemplate } from '../model/readyTemplates';
import { templateRepository } from '../model/templateRepository';
import { readyPreview, savedPreview, type TemplatePreview } from './templateItems';

const text = ptBR.templates.preview;

// Lê o modelo (pronto, do código; salvo, do banco). null = o modelo salvo não existe mais.
export async function loadTemplatePreview(templateId: string): Promise<TemplatePreview | null> {
  const ready = findReadyTemplate(templateId);
  if (ready) return readyPreview(ready);
  const saved = await templateRepository.getById(templateId);
  return saved ? savedPreview(saved) : null;
}

// Prévia do modelo: o que ele é e como o quadro vem (colunas, cartões de exemplo e etiquetas).
// "Usar este modelo" abre a folha "Novo quadro a partir de X". Se o modelo salvo for apagado
// (ex.: pelo "Desfazer"), a tela volta. Sem skeleton (decisão do autor).
export function useTemplatePreviewViewModel(templateId: string) {
  const [preview, setPreview] = useState<TemplatePreview | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;
    const reload = () => {
      loadTemplatePreview(templateId)
        .then((result) => {
          if (!isActive) return;
          if (!result) {
            router.back();
            return;
          }
          setPreview(result);
          setErrorText(null);
        })
        .catch((error: unknown) => {
          console.warn('Falha ao carregar o modelo.', error);
          if (isActive) setErrorText(ptBR.common.loadError);
        });
    };
    reload();
    const unsubscribe = subscribeToDataChanges(reload);
    return () => {
      isActive = false;
      unsubscribe();
    };
  }, [templateId]);

  return {
    isLoading: preview === null && errorText === null,
    errorText,
    preview,
    subtitle: text.subtitle,
    howItComes: text.howItComes,
    labelsTitle: text.labels,
    useLabel: text.use,
    useTemplate: useCallback(() => {
      openRoute({ pathname: '/templates/[templateId]/new-board', params: { templateId } });
    }, [templateId]),
    goBack: router.back,
  };
}
