import { useEffect, useState } from 'react';

import { subscribeToDataChanges } from '@/db/changes';

import { preferencesRepository } from '../model/preferencesRepository';
import { loadUserName } from '../model/userProfile';

export interface UserNameState {
  // false = ainda lendo do banco (não dá para saber se já há nome).
  isLoaded: boolean;
  // null = o usuário ainda não disse como quer ser chamado.
  name: string | null;
}

// Nome ou apelido da saudação, relido quando o banco muda (primeiro acesso, "Apagar todos os meus
// dados").
export function useUserName(): UserNameState {
  const [state, setState] = useState<UserNameState>({ isLoaded: false, name: null });

  useEffect(() => {
    let isActive = true;
    const load = () => {
      loadUserName(preferencesRepository)
        .then((name) => {
          if (isActive) setState({ isLoaded: true, name });
        })
        .catch((error: unknown) => {
          console.warn('Falha ao ler o nome.', error);
        });
    };
    load();
    const unsubscribe = subscribeToDataChanges(load);
    return () => {
      isActive = false;
      unsubscribe();
    };
  }, []);

  return state;
}
