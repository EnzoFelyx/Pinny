import { useEffect, useState } from 'react';

import { subscribeToDataChanges } from '@/db/changes';

import { folderRepository } from '../model/folderRepository';

// Quantas pastas estão arquivadas (botão da Início). Recarrega quando o banco muda.
export function useArchivedFolderCount(): number {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let isActive = true;
    const reload = () => {
      folderRepository
        .countArchived()
        .then((total) => {
          if (isActive) setCount(total);
        })
        .catch((error: unknown) => {
          // Só o botão de arquivados depende disso: sem a contagem, ele não aparece.
          console.warn('Falha ao contar as pastas arquivadas.', error);
        });
    };
    reload();
    const unsubscribe = subscribeToDataChanges(reload);
    return () => {
      isActive = false;
      unsubscribe();
    };
  }, []);

  return count;
}
