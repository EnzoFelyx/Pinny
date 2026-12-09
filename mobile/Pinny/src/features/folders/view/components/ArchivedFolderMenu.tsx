import { Button, Divider } from '@expo/ui/swift-ui';

import { IconMenu } from '@/components/IconMenu';
import { ptBR } from '@/i18n/pt-BR';

const text = ptBR.folders.folderMenu;

export interface ArchivedFolderActions {
  // Volta para o fim da Início, sem fixar (com desfazer).
  unarchive: (folderId: string) => void;
  // Mesmo alerta e desfazer do "Apagar" da Início.
  delete: (folderId: string) => void;
}

interface ArchivedFolderMenuProps {
  folderId: string;
  accessibilityLabel: string;
  actions: ArchivedFolderActions;
}

// "⋮" da pasta arquivada (menu nativo do iOS): Desarquivar e Apagar (vermelho, separado).
export function ArchivedFolderMenu({
  folderId,
  accessibilityLabel,
  actions,
}: ArchivedFolderMenuProps) {
  return (
    <IconMenu accessibilityLabel={accessibilityLabel} isVertical>
      <Button
        label={text.unarchive}
        systemImage="tray.and.arrow.up"
        onPress={() => actions.unarchive(folderId)}
      />
      <Divider />
      <Button
        label={text.delete}
        systemImage="trash"
        role="destructive"
        onPress={() => actions.delete(folderId)}
      />
    </IconMenu>
  );
}
