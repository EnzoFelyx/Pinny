import { Button, Divider } from '@expo/ui/swift-ui';

import { IconMenu } from '@/components/IconMenu';
import { ptBR } from '@/i18n/pt-BR';

const text = ptBR.templates.menu;

export interface SavedTemplateActions {
  rename: (templateId: string) => void;
  delete: (templateId: string) => void;
}

interface TemplateMenuProps {
  templateId: string;
  accessibilityLabel: string;
  actions: SavedTemplateActions;
}

// "…" de um modelo salvo (menu nativo do iOS): Renomear e Apagar (vermelho, separado).
export function TemplateMenu({ templateId, accessibilityLabel, actions }: TemplateMenuProps) {
  return (
    <IconMenu accessibilityLabel={accessibilityLabel}>
      <Button label={text.rename} systemImage="pencil" onPress={() => actions.rename(templateId)} />
      <Divider />
      <Button
        label={text.delete}
        systemImage="trash"
        role="destructive"
        onPress={() => actions.delete(templateId)}
      />
    </IconMenu>
  );
}
