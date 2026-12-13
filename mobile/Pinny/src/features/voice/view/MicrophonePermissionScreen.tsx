import { Mic } from 'lucide-react-native';

import { PermissionSheet } from '@/components/PermissionSheet';
import { ptBR } from '@/i18n/pt-BR';

import { useMicrophonePermissionViewModel } from '../viewmodel/useMicrophonePermissionViewModel';

const text = ptBR.voice.permission;

// Folha "Fale o seu cartão" (Figma "Pinny · 03 · Permissões"): na primeira vez que a tela de voz
// abre, antes do pedido do iOS.
export function MicrophonePermissionScreen() {
  const vm = useMicrophonePermissionViewModel();

  return (
    <PermissionSheet
      title={text.title}
      message={text.message}
      icon={Mic}
      tone="lavender"
      continueLabel={text.continue}
      notNowLabel={text.notNow}
      isAsking={vm.isAsking}
      onContinue={vm.allow}
      onNotNow={vm.dismiss}
    />
  );
}
