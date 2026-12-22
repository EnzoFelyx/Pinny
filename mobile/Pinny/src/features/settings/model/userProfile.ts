import type { PreferencesRepository } from './preferencesRepository';

// Nome ou apelido da saudação ("Bem-vindo, Enzo!"). Fica só no aparelho (tabela preferences),
// entra no "Apagar todos os meus dados" e é citado na política de privacidade.
export const USER_NAME_MAX_LENGTH = 30;

type NameStore = Pick<PreferencesRepository, 'getText' | 'setText'>;

// Tira espaços das pontas e repetidos; vazio vira null (ainda sem nome).
export function normalizeUserName(raw: string): string | null {
  const name = raw.trim().replace(/\s+/g, ' ').slice(0, USER_NAME_MAX_LENGTH).trim();
  return name === '' ? null : name;
}

export function loadUserName(preferences: NameStore): Promise<string | null> {
  return preferences.getText('userName');
}

// Devolve o nome gravado, ou null se o texto era vazio (nada é gravado).
export async function saveUserName(preferences: NameStore, raw: string): Promise<string | null> {
  const name = normalizeUserName(raw);
  if (name === null) return null;
  await preferences.setText('userName', name);
  return name;
}
