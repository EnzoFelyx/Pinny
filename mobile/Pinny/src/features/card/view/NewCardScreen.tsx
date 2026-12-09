import { DatePicker, Host } from '@expo/ui/swift-ui';
import {
  accessibilityLabel,
  datePickerStyle,
  environment,
  tint,
} from '@expo/ui/swift-ui/modifiers';
import { StickyNote } from 'lucide-react-native';
import { View } from 'react-native';

import { NameSheet } from '@/components/NameSheet';
import { ToggleRow } from '@/components/ToggleRow';
import { ptBR } from '@/i18n/pt-BR';
import { colors } from '@/theme';

import { useNewCardViewModel } from '../viewmodel/useNewCardViewModel';

const text = ptBR.card.newCard;
// O campo compacto do iOS (dia e horário), em português e no roxo do app, como na folha
// "Data e horário".
const dueDateModifiers = [
  datePickerStyle('compact'),
  accessibilityLabel(text.dueDateA11y),
  environment('locale', 'pt_BR'),
  tint(colors.primary),
];

interface NewCardScreenProps {
  columnId: string;
}

// Folha "Novo cartão" (decisão do autor, 2026-12-08): o título e a linha opcional "Data e
// horário"; ligada, mostra o dia e o horário no campo compacto do iOS. O resto do cartão é
// editado no detalhe.
export function NewCardScreen({ columnId }: NewCardScreenProps) {
  const vm = useNewCardViewModel(columnId);

  return (
    <NameSheet
      title={text.title}
      label={text.label}
      icon={StickyNote}
      placeholder={text.placeholder}
      submitLabel={text.submit}
      name={vm.title}
      canSubmit={vm.canCreate}
      errorText={vm.errorText}
      onChangeName={vm.changeTitle}
      onSubmit={vm.create}
    >
      <View className="gap-2">
        <ToggleRow
          label={text.dueDateLabel}
          hint={vm.hasDueDate ? text.dueDateHint : undefined}
          value={vm.hasDueDate}
          onValueChange={vm.toggleDueDate}
        />
        {vm.dueDate ? (
          <View className="items-start">
            <Host matchContents>
              <DatePicker
                selection={vm.dueDate}
                displayedComponents={['date', 'hourAndMinute']}
                onDateChange={vm.changeDueDate}
                modifiers={dueDateModifiers}
              />
            </Host>
          </View>
        ) : null}
      </View>
    </NameSheet>
  );
}
