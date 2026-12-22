import { View } from 'react-native';

import { SkeletonBar, SkeletonGroup } from '@/components/Skeleton';
import { ptBR } from '@/i18n/pt-BR';

// Linhas de modelo nas medidas reais do TemplateRow: ícone de 44, nome e descrição.
const ROWS = 3;

// Skeleton de "Meus modelos" enquanto os modelos salvos carregam.
export function TemplatesSkeleton() {
  return (
    <SkeletonGroup accessibilityLabel={ptBR.templates.loading} className="gap-3">
      {Array.from({ length: ROWS }, (_, row) => (
        <View
          key={row}
          className="flex-row items-center gap-3 rounded-[20px] bg-surface p-3 shadow-card"
        >
          <SkeletonBar className="h-11 w-11 rounded-[14px]" />
          <View className="flex-1 gap-2">
            <SkeletonBar className="h-[15px] w-3/5 rounded-[6px]" />
            <SkeletonBar className="h-[12px] w-4/5 rounded-[6px]" />
          </View>
        </View>
      ))}
    </SkeletonGroup>
  );
}
