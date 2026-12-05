import { normalizeForSearch } from '@/utils/text';

import { READY_TEMPLATES } from './readyTemplates';
import type { SavedTemplate } from './template.types';

// Dois modelos não podem ter o mesmo nome, nem um salvo repetir o de um pronto (ex.: "Viagem").
// Compara sem diferenciar maiúsculas, acentos e espaços nas pontas. exceptId = o próprio modelo,
// ao renomear (manter o nome não é repetir).
export function isTemplateNameTaken(
  name: string,
  saved: readonly SavedTemplate[],
  exceptId?: string,
): boolean {
  const target = normalizeForSearch(name);
  if (!target) return false;
  const titles = [
    ...READY_TEMPLATES.map((template) => template.title),
    ...saved.filter((template) => template.id !== exceptId).map((template) => template.title),
  ];
  return titles.some((title) => normalizeForSearch(title) === target);
}
