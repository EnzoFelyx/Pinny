import { DatePicker, Host } from '@expo/ui/swift-ui';
import {
  accessibilityLabel,
  datePickerStyle,
  environment,
  tint,
} from '@expo/ui/swift-ui/modifiers';
import { AlignLeft, StickyNote } from 'lucide-react-native';
import { View } from 'react-native';

import { Input } from '@/components/Input';
import { NameSheet } from '@/components/NameSheet';
import { PriorityChip } from '@/components/PriorityChip';
import { ToggleRow } from '@/components/ToggleRow';
import { DEVICE_FEATURES } from '@/constants/deviceFeatures';
import { VoiceInvite } from '@/features/voice/view/components/VoiceInvite';
import { ptBR } from '@/i18n/pt-BR';
import { colors } from '@/theme';

import { type NewCardPrefill, useNewCardViewModel } from '../viewmodel/useNewCardViewModel';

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
  prefill?: NewCardPrefill;
}

// Folha "Novo cartão" (decisão do autor, 2026-12-08; Figma "Criar cartão · Texto ou voz"): o
// microfone em destaque em cima, o título e a linha opcional "Data e horário"; ligada, mostra o
// dia e o horário no campo compacto do iOS. Vinda do "Editar" da voz, mostra também a descrição
// e a prioridade ditas. O resto do cartão é editado no detalhe.
export function NewCardScreen({ columnId, prefill }: NewCardScreenProps) {
  const vm = useNewCardViewModel(columnId, prefill);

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
      leading={DEVICE_FEATURES.voice ? <VoiceInvite onPress={vm.openVoice} /> : null}
    >
      {vm.hasDescription ? (
        <Input
          label={text.descriptionLabel}
          icon={AlignLeft}
          value={vm.description}
          onChangeText={vm.changeDescription}
          multiline
        />
      ) : null}
      {vm.priority ? (
        <View className="flex-row">
          <PriorityChip priority={vm.priority} />
        </View>
      ) : null}
      <View className="gap-2">
        <ToggleRow
          label={text.dueDateLabel}
          hint={vm.hasDueDate && DEVICE_FEATURES.notifications ? text.dueDateHint : undefined}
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
