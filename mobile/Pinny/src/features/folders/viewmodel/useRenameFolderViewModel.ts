import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';

import { ptBR } from '@/i18n/pt-BR';

import { folderRepository } from '../model/folderRepository';
import { useFolderAppearanceDraft } from './useFolderAppearanceDraft';

// Folha "Personalizar pasta" ("Personalizar" no menu da pasta e toque no nome dela): o nome, a cor
// e o ícone, gravados juntos ao salvar.
export function useRenameFolderViewModel(folderId: string) {
  const [name, setName] = useState('');
  const appearance = useFolderAppearanceDraft();
  const { icon, color, chooseIcon, chooseColor } = appearance;
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;
    folderRepository
      .getById(folderId)
      .then((folder) => {
        if (!isActive || !folder) return;
        setName(folder.title);
        chooseIcon(folder.icon);
        chooseColor(folder.color);
      })
      .catch((error: unknown) => {
        console.warn('Falha ao carregar a pasta.', error);
        if (isActive) setErrorText(ptBR.common.loadError);
      });
    return () => {
      isActive = false;
    };
  }, [folderId, chooseIcon, chooseColor]);

  const save = useCallback(async () => {
    const title = name.trim();
    if (!title) return;
    try {
      await folderRepository.customize(folderId, { title, icon, color });
      router.back();
    } catch (error: unknown) {
      console.warn('Falha ao personalizar a pasta.', error);
      setErrorText(ptBR.common.saveError);
    }
  }, [folderId, name, icon, color]);

  return {
    name,
    errorText,
    canSave: name.trim().length > 0,
    changeName: setName,
    appearance,
    save,
  };
}
