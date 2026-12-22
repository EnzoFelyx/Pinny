import { KeyboardAvoidingView, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Input } from '@/components/Input';

import { useFirstAccessViewModel } from '../viewmodel/useFirstAccessViewModel';

// Primeiro acesso (Figma "Primeiro acesso"): janela no meio da Início escurecida, acima do
// teclado, perguntando como chamar a pessoa. Não fecha por gesto: só "Continuar" com um nome.
export function FirstAccessScreen() {
  const vm = useFirstAccessViewModel();

  return (
    <KeyboardAvoidingView behavior="padding" className="flex-1 justify-center bg-overlay px-6">
      <View className="gap-3 rounded-[24px] bg-surface p-6 shadow-lifted">
        <Text accessibilityRole="header" className="text-title text-text-primary">
          {vm.title}
        </Text>
        <Text className="text-body text-text-secondary">{vm.message}</Text>
        <Input
          label={vm.fieldLabel}
          isLabelHidden
          placeholder={vm.fieldLabel}
          value={vm.draft}
          maxLength={vm.maxLength}
          onChangeText={vm.changeDraft}
          returnKeyType="done"
          onSubmitEditing={vm.submit}
          autoFocus
        />
        {vm.errorText ? (
          <Text accessibilityLiveRegion="polite" className="text-body text-alert">
            {vm.errorText}
          </Text>
        ) : null}
        <Button label={vm.submitLabel} disabled={!vm.canSubmit} onPress={vm.submit} />
      </View>
    </KeyboardAvoidingView>
  );
}
