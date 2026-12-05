import { FileText } from 'lucide-react-native';

import { NameSheet } from '@/components/NameSheet';
import { ptBR } from '@/i18n/pt-BR';

import { useRenameTemplateViewModel } from '../viewmodel/useRenameTemplateViewModel';

const text = ptBR.templates;

interface RenameTemplateScreenProps {
  templateId: string;
}

// Folha "Renomear modelo", aberta pelo "…" de um modelo salvo.
export function RenameTemplateScreen({ templateId }: RenameTemplateScreenProps) {
  const vm = useRenameTemplateViewModel(templateId);

  return (
    <NameSheet
      title={text.rename.title}
      label={text.saveFromBoard.label}
      icon={FileText}
      placeholder={ptBR.folders.newBoard.placeholder}
      submitLabel={text.rename.submit}
      name={vm.name}
      canSubmit={vm.canSave}
      errorText={vm.errorText}
      onChangeName={vm.changeName}
      onSubmit={vm.save}
    />
  );
}
