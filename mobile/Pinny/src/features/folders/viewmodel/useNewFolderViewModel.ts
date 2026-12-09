import { router } from 'expo-router';
import { useCallback, useState } from 'react';

import { ptBR } from '@/i18n/pt-BR';

import { folderRepository } from '../model/folderRepository';
import { useFolderAppearanceDraft } from './useFolderAppearanceDraft';

// Folha "Nova pasta", aberta pelo "+" do topo da Início: o nome, a cor e o ícone (etapa 8).
export function useNewFolderViewModel() {
  const [name, setName] = useState('');
  const appearance = useFolderAppearanceDraft();
  const { icon, color } = appearance;
  const [errorText, setErrorText] = useState<string | null>(null);

  const create = useCallback(async () => {
    const title = name.trim();
    if (!title) return;
    try {
      await folderRepository.create({ title, icon, color });
      router.back();
    } catch (error: unknown) {
      console.warn('Falha ao criar a pasta.', error);
      setErrorText(ptBR.common.saveError);
    }
  }, [name, icon, color]);

  return {
    name,
    errorText,
    canCreate: name.trim().length > 0,
    changeName: setName,
    appearance,
    create,
  };
}
