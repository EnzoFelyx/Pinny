import { ChevronLeft } from 'lucide-react-native';
import { Text, View } from 'react-native';

import { GlassIconButton } from '@/components/GlassIconButton';
import { ptBR } from '@/i18n/pt-BR';

interface PageHeaderProps {
  title: string;
  // Frase embaixo do título (14, textSecondary).
  subtitle?: string;
  // Sem onBack, é o topo de uma tela principal (sem botão de voltar).
  onBack?: () => void;
}

// Topo das telas simples (Ajustes e suas subtelas, Figma "Pinny · 07 · Ajustes"): botão de voltar
// redondo, título e subtítulo. Com o botão de voltar, o subtítulo fica embaixo dos dois, na margem
// da página. Para o topo com título editável, use o ScreenHeader.
export function PageHeader({ title, subtitle, onBack }: PageHeaderProps) {
  const titleText = (
    <Text accessibilityRole="header" className="text-hero text-text-primary">
      {title}
    </Text>
  );
  const subtitleText = subtitle ? (
    <Text className="text-body text-text-secondary">{subtitle}</Text>
  ) : null;

  if (!onBack) {
    return (
      <View className="gap-1.5">
        {titleText}
        {subtitleText}
      </View>
    );
  }

  return (
    <View className="gap-3">
      <View className="flex-row items-center gap-3">
        <GlassIconButton
          icon={ChevronLeft}
          accessibilityLabel={ptBR.common.back}
          onPress={onBack}
        />
        <View className="flex-1">{titleText}</View>
      </View>
      {subtitleText}
    </View>
  );
}
