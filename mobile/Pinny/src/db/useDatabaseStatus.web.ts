import { migrate } from 'drizzle-orm/expo-sqlite/migrator';
import { useEffect, useState } from 'react';

import { openWebDatabase } from '@/web/database/webDatabase';
import { seedDemo } from '@/web/demo/seedDemo';
import '@/web/setup';
import { useWebFonts } from '@/web/useWebFonts';

import { db } from './client';
import migrations from './migrations/migrations';

export type DatabaseStatus = 'loading' | 'ready' | 'error';

async function prepare(): Promise<void> {
  await openWebDatabase();
  await migrate(db, migrations);
  await seedDemo();
}

// Na web, abrir o banco é assíncrono (baixa o SQLite em WebAssembly). Na primeira visita, ele já
// vem com um quadro de exemplo. A fonte carrega junto, para a tela não trocar de letra depois de aberta.
export function useDatabaseStatus(): DatabaseStatus {
  const isFontReady = useWebFonts();
  const [status, setStatus] = useState<DatabaseStatus>('loading');

  useEffect(() => {
    let isActive = true;
    prepare()
      .then(() => {
        if (isActive) setStatus('ready');
      })
      .catch((error: unknown) => {
        console.error('Falha ao preparar o banco local.', error);
        if (isActive) setStatus('error');
      });
    return () => {
      isActive = false;
    };
  }, []);

  return status === 'ready' && !isFontReady ? 'loading' : status;
}
