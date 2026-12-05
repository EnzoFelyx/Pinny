import { Folder, SquareKanban } from 'lucide-react-native';
import { Text } from 'react-native';

import { MenuPickerField } from '@/components/MenuPickerField';
import { NameSheet } from '@/components/NameSheet';
import { ptBR } from '@/i18n/pt-BR';

import { useNewBoardFromTemplateViewModel } from '../viewmodel/useNewBoardFromTemplateViewModel';

const text = ptBR.templates.newBoard;

interface NewBoardFromTemplateScreenProps {
  templateId: string;
}

// Folha "Novo quadro a partir de X" (Figma "Modelos · Novo quadro"): o nome do quadro e a pasta,
// escolhida no menu nativo, sem empilhar outra folha.
export function NewBoardFromTemplateScreen({ templateId }: NewBoardFromTemplateScreenProps) {
  const vm = useNewBoardFromTemplateViewModel(templateId);

  return (
    <NameSheet
      title={vm.title}
      label={text.label}
      icon={SquareKanban}
      placeholder={ptBR.folders.newBoard.placeholder}
      submitLabel={text.submit}
      hint={ptBR.common.renameLaterHint}
      name={vm.name}
      canSubmit={vm.canCreate}
      errorText={vm.errorText}
      onChangeName={vm.changeName}
      onSubmit={vm.create}
    >
      {vm.noFolderText ? (
        <Text className="text-body text-text-secondary">{vm.noFolderText}</Text>
      ) : vm.folderId ? (
        <MenuPickerField
          label={text.folder}
          icon={Folder}
          options={vm.folderOptions}
          value={vm.folderId}
          onChange={vm.changeFolder}
        />
      ) : null}
    </NameSheet>
  );
}
