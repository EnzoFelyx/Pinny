import { useMemo } from 'react';

import { ptBR } from '@/i18n/pt-BR';
import { openRoute } from '@/navigation/openRoute';

import { useShakeToggle } from './useShakeToggle';

const text = ptBR.settings;

// Tela Ajustes (aba): as linhas que abrem as outras telas e o interruptor do chacoalhar.
export function useSettingsViewModel() {
  const shake = useShakeToggle();

  const open = useMemo(
    () => ({
      notifications: () => openRoute('/settings/notifications'),
      about: () => openRoute('/settings/about'),
      privacy: () => openRoute('/settings/privacy'),
      terms: () => openRoute('/settings/terms'),
      licenses: () => openRoute('/settings/licenses'),
      export: () => openRoute('/settings/export'),
      erase: () => openRoute('/settings/erase'),
    }),
    [],
  );

  return { title: text.title, subtitle: text.subtitle, labels: text.rows, shake, open };
}
