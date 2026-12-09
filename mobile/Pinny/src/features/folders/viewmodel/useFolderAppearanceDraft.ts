import { useState } from 'react';

import { FOLDER_ICONS, LABEL_COLORS } from '@/db/schema';
import type { LabelColor } from '@/features/card/model/card.types';

import type { FolderIcon } from '../model/folder.schema';

const DEFAULT_ICON: FolderIcon = 'folder';
const DEFAULT_COLOR: LabelColor = 'lavender';

// Ícone e cor escolhidos nas folhas "Nova pasta" e "Personalizar pasta" (só gravam ao salvar).
export function useFolderAppearanceDraft() {
  const [icon, setIcon] = useState<FolderIcon>(DEFAULT_ICON);
  const [color, setColor] = useState<LabelColor>(DEFAULT_COLOR);

  return {
    icon,
    color,
    iconOptions: FOLDER_ICONS,
    colorOptions: LABEL_COLORS,
    chooseIcon: setIcon,
    chooseColor: setColor,
  };
}

export type FolderAppearanceDraft = ReturnType<typeof useFolderAppearanceDraft>;
