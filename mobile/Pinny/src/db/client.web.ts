import { drizzle } from 'drizzle-orm/expo-sqlite/driver';
import type { SQLiteDatabase } from 'expo-sqlite';

import { webDatabaseClient } from '@/web/database/webDatabase';

import * as schema from './schema';

export const DATABASE_NAME = 'pinny.db';

// Na web, o mesmo Drizzle fala com o SQLite em WebAssembly. O cliente tem só as chamadas que o
// Drizzle usa do expo-sqlite, por isso a conversão de tipo.
export const db = drizzle(webDatabaseClient as unknown as SQLiteDatabase, { schema });

export type Database = typeof db;
