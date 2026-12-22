import { useMemo } from 'react';

import { CONTACT_EMAIL } from '@/constants/appInfo';
import { useGoBack } from '@/hooks/useGoBack';
import { ptBR } from '@/i18n/pt-BR';

import { OPEN_SOURCE_LICENSES, type OpenSourceLicense } from '../model/openSourceLicenses';

export type LegalDocumentKind = 'privacy' | 'terms' | 'licenses';

// Trecho do texto legal. Com contact, o e-mail de contato fecha o texto.
interface LegalSource {
  title?: string;
  body: string;
  contact?: boolean;
}

export interface LegalSection {
  title: string | null;
  body: string;
}

const text = ptBR.settings;

const documents: Record<
  LegalDocumentKind,
  { title: string; subtitle: string; heading: string; sections: readonly LegalSource[] }
> = {
  privacy: text.privacy,
  terms: text.terms,
  licenses: { ...text.licenses, sections: [{ body: text.licenses.intro }] },
};

// Política de privacidade, termos de uso e licenças: o mesmo formato de tela (Figma "Pinny · 07 ·
// Ajustes"). Os textos vêm de i18n; as licenças, do model.
export function useLegalDocumentViewModel(kind: LegalDocumentKind) {
  const goBack = useGoBack();

  return useMemo(() => {
    const document = documents[kind];
    const sections: LegalSection[] = document.sections.map((section) => ({
      title: section.title ?? null,
      body: section.contact ? `${section.body}${CONTACT_EMAIL}.` : section.body,
    }));
    const licenses: readonly OpenSourceLicense[] = kind === 'licenses' ? OPEN_SOURCE_LICENSES : [];
    return {
      title: document.title,
      subtitle: document.subtitle,
      heading: document.heading,
      sections,
      licenses,
      goBack,
    };
  }, [kind, goBack]);
}
