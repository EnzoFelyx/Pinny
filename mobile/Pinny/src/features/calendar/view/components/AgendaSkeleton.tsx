import { View } from 'react-native';

import { SkeletonBar, SkeletonGroup } from '@/components/Skeleton';
import { ptBR } from '@/i18n/pt-BR';

const ROWS = 2;

// Skeleton da lista do dia enquanto os cartões com prazo carregam (o calendário já aparece).
export function AgendaSkeleton() {
  return (
    <SkeletonGroup accessibilityLabel={ptBR.calendar.loading} className="gap-3">
      <SkeletonBar className="h-[18px] w-1/2 rounded-[6px]" />
      {Array.from({ length: ROWS }, (_, row) => (
        <View key={row} className="gap-2 rounded-[18px] bg-surface p-3 shadow-card">
          <SkeletonBar className="h-[15px] w-4/5 rounded-[6px]" />
          <SkeletonBar className="h-[22px] w-1/3 rounded-[12px]" />
        </View>
      ))}
    </SkeletonGroup>
  );
}
