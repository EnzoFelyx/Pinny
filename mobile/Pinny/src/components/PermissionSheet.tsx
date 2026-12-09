import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';

import { Button } from '@/components/Button';
import { HighlightPanel } from '@/components/HighlightPanel';
import { SheetLayout } from '@/components/SheetLayout';
import type { LabelColor } from '@/features/card/model/card.types';

interface PermissionSheetProps {
  title: string;
  message: string;
  icon: LucideIcon;
  // Acento do bloco (Figma: lavanda nas notificações, azul no calendário, pêssego no microfone).
  tone: LabelColor;
  continueLabel: string;
  notNowLabel: string;
  isAsking: boolean;
  onContinue: () => void;
  onNotNow: () => void;
}

// Explicação curta antes de um pedido de permissão do iOS (CLAUDE.md, seção 12, regra 6; Figma
// "Pinny · 03 · Permissões"): o ícone e o porquê num bloco no acento, "Continuar" e "Agora não"
// visível, sem culpar ninguém (regra 9).
export function PermissionSheet({
  title,
  message,
  icon,
  tone,
  continueLabel,
  notNowLabel,
  isAsking,
  onContinue,
  onNotNow,
}: PermissionSheetProps) {
  return (
    <SheetLayout title={title} bottomSpace="roomy">
      <HighlightPanel icon={icon} tone={tone} message={message} />
      <View className="gap-3">
        <Button label={continueLabel} onPress={onContinue} disabled={isAsking} />
        <Button label={notNowLabel} variant="ghost" onPress={onNotNow} />
      </View>
    </SheetLayout>
  );
}
