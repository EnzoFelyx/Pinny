import { useCallback, useMemo, useState } from 'react';

import { ptBR } from '@/i18n/pt-BR';
import { openRoute } from '@/navigation/openRoute';

import { READY_TEMPLATES } from '../model/readyTemplates';
import { toReadyItem, toSavedItem } from './templateItems';
import { useDeleteTemplate } from './useDeleteTemplate';
import { useSavedTemplates } from './useSavedTemplates';

const text = ptBR.templates;

export type TemplatesTab = 'ready' | 'saved';

const readyItems = READY_TEMPLATES.map(toReadyItem);

// Aba Modelos: "Prontos" (vêm com o app) e "Meus modelos" (salvos de um quadro). Tocar abre a
// prévia; cada modelo salvo tem o "…" com Renomear e Apagar. "Meus modelos" tem skeleton.
export function useTemplatesViewModel() {
  const [tab, setTab] = useState<TemplatesTab>('ready');
  const { templates, errorText } = useSavedTemplates();
  const deleteTemplate = useDeleteTemplate();
  const savedItems = useMemo(() => (templates ?? []).map(toSavedItem), [templates]);

  const savedActions = useMemo(
    () => ({
      rename: (templateId: string) => {
        openRoute({ pathname: '/templates/[templateId]/rename', params: { templateId } });
      },
      delete: deleteTemplate.request,
    }),
    [deleteTemplate.request],
  );

  return {
    title: text.title,
    subtitle: text.subtitle,
    tab,
    tabOptions: [
      { value: 'ready' as const, label: text.tabs.ready },
      { value: 'saved' as const, label: text.tabs.saved },
    ],
    changeTab: setTab,
    readyItems,
    savedItems,
    errorText,
    // "Meus modelos" mostra o skeleton até a primeira carga (os prontos vêm com o app).
    isSavedLoading: templates === null && errorText === null,
    // Só depois de carregar, para o estado vazio não piscar.
    isSavedEmpty: templates !== null && templates.length === 0,
    openTemplate: useCallback((templateId: string) => {
      openRoute({ pathname: '/templates/[templateId]', params: { templateId } });
    }, []),
    savedActions,
    deleteRequest: deleteTemplate.confirmRequest,
    confirmDelete: deleteTemplate.confirm,
    cancelDelete: deleteTemplate.cancel,
  };
}
