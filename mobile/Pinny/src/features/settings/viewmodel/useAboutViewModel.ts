import { useCallback } from 'react';

import { APP_VERSION, CONTACT_EMAIL, DEVELOPER_NAME } from '@/constants/appInfo';
import { useGoBack } from '@/hooks/useGoBack';
import { ptBR } from '@/i18n/pt-BR';
import { openRoute } from '@/navigation/openRoute';

const text = ptBR.settings.about;

// Sobre o Pinny (CLAUDE.md, seção 12, regra 16): desenvolvedor, contato e versão.
export function useAboutViewModel() {
  return {
    title: text.title,
    panelTitle: text.panelTitle,
    panelMessage: text.panelMessage,
    details: [
      { label: text.developer, value: DEVELOPER_NAME },
      { label: text.contact, value: CONTACT_EMAIL },
      { label: text.version, value: APP_VERSION },
    ],
    licensesTitle: ptBR.settings.rows.licenses,
    licensesHint: text.licensesHint,
    openLicenses: useCallback(() => openRoute('/settings/licenses'), []),
    goBack: useGoBack(),
  };
}
