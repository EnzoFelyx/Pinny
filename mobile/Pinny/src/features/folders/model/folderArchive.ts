import { PINNED_FOLDERS_LIMIT } from '@/constants/limits';
import { nowIso } from '@/utils/time';

import type { Folder } from './folder.schema';
import type { FolderPlacement, FolderRepository } from './folderRepository';

// Onde a pasta estava: o que o "Desfazer" precisa para devolvê-la.
export interface FolderPlace extends FolderPlacement {
  folderId: string;
}

function placeOf(folder: Folder): FolderPlace {
  return {
    folderId: folder.id,
    position: folder.position,
    pinnedAt: folder.pinnedAt,
    archivedAt: folder.archivedAt,
  };
}

// "Arquivar": a pasta sai da Início e perde a fixação (libera a vaga); a posição fica guardada.
// Devolve onde ela estava. null = a pasta não existe ou já está arquivada.
export async function archiveFolder(
  folderId: string,
  folders: FolderRepository,
): Promise<FolderPlace | null> {
  const before = await folders.getById(folderId);
  if (!before || before.archivedAt !== null) return null;
  await folders.setPlacement(folderId, {
    position: before.position,
    pinnedAt: null,
    archivedAt: nowIso(),
  });
  return placeOf(before);
}

// "Desarquivar": a pasta volta para a Início, sem fixar, no topo das não fixadas (conta como uso). Devolve onde ela estava.
// null = a pasta não existe ou não está arquivada.
export async function unarchiveFolder(
  folderId: string,
  folders: FolderRepository,
): Promise<FolderPlace | null> {
  const before = await folders.getById(folderId);
  if (!before || before.archivedAt === null) return null;
  await folders.move(folderId, {});
  const moved = await folders.getById(folderId);
  await folders.setPlacement(folderId, {
    position: moved?.position ?? before.position,
    pinnedAt: null,
    archivedAt: null,
  });
  await folders.touch(folderId);
  return placeOf(before);
}

// Devolve a pasta à posição, à fixação e ao arquivamento de antes. A fixação só volta se a pasta
// ficar ativa e a Início ainda tiver vaga (no máximo PINNED_FOLDERS_LIMIT). Devolve onde ela
// estava antes disso (para refazer). null = a pasta não existe mais.
export async function restoreFolderPlace(
  place: FolderPlace,
  folders: FolderRepository,
): Promise<FolderPlace | null> {
  const before = await folders.getById(place.folderId);
  if (!before) return null;
  // Desafixa antes de contar, para a própria pasta não ocupar a vaga.
  await folders.setPlacement(place.folderId, { ...placeOf(before), pinnedAt: null });
  const fits = (await folders.countPinned()) < PINNED_FOLDERS_LIMIT;
  const keepsPin = place.pinnedAt !== null && place.archivedAt === null && fits;
  await folders.setPlacement(place.folderId, {
    position: place.position,
    pinnedAt: keepsPin ? place.pinnedAt : null,
    archivedAt: place.archivedAt,
  });
  return placeOf(before);
}
