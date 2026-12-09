import { FileText } from 'lucide-react-native';

import { NameSheet } from '@/components/NameSheet';
import { ToggleRow } from '@/components/ToggleRow';
import { ptBR } from '@/i18n/pt-BR';

import { useSaveTemplateViewModel } from '../viewmodel/useSaveTemplateViewModel';

const text = ptBR.templates.saveFromBoard;

interface SaveTemplateScreenProps {
  boardId: string;
}

// Folha "Salvar como modelo" (Figma "Modelos · Salvar como modelo"), aberta pelo "…" do quadro.
export function SaveTemplateScreen({ boardId }: SaveTemplateScreenProps) {
  const vm = useSaveTemplateViewModel(boardId);

  return (
    <NameSheet
      title={text.title}
      description={text.description}
      label={text.label}
      icon={FileText}
      placeholder={ptBR.folders.newBoard.placeholder}
      submitLabel={text.submit}
      hint={ptBR.common.renameLaterHint}
      name={vm.name}
      canSubmit={vm.canSave}
      errorText={vm.errorText}
      onChangeName={vm.changeName}
      onSubmit={vm.save}
    >
      {vm.includeCards ? (
        <ToggleRow
          label={vm.includeCards.label}
          hint={vm.includeCards.hint}
          value={vm.includeCards.value}
          onValueChange={vm.includeCards.change}
        />
      ) : null}
    </NameSheet>
  );
}
