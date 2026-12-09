import { CalendarSync } from 'lucide-react-native';

import { PermissionSheet } from '@/components/PermissionSheet';
import { ptBR } from '@/i18n/pt-BR';

import {
  type CalendarPermissionPurpose,
  useCalendarPermissionViewModel,
} from '../viewmodel/useCalendarPermissionViewModel';

const text = ptBR.calendarSync.permission;

interface CalendarPermissionScreenProps {
  purpose: CalendarPermissionPurpose;
}

// Folha "Seu calendário no Pinny" (Figma "Pinny · 03 · Permissões", em azul-bebê): aparece ao
// ligar a sincronização ou "Mostrar eventos do celular" pela primeira vez, antes do pedido do iOS.
export function CalendarPermissionScreen({ purpose }: CalendarPermissionScreenProps) {
  const vm = useCalendarPermissionViewModel(purpose);

  return (
    <PermissionSheet
      title={text.title}
      message={text.message}
      icon={CalendarSync}
      tone="babyBlue"
      continueLabel={text.continue}
      notNowLabel={text.notNow}
      isAsking={vm.isAsking}
      onContinue={vm.allow}
      onNotNow={vm.dismiss}
    />
  );
}
