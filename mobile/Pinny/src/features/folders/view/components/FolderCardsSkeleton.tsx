import { View } from 'react-native';

import { SkeletonBar, SkeletonGroup } from '@/components/Skeleton';

// Cartões de pasta carregando, nas medidas reais: nome (32 de altura) e uma linha de 2 quadros (64).
const FOLDER_COUNT = 2;
const BOARD_ROWS = 1;

interface FolderCardsSkeletonProps {
  // Lido uma vez pelo leitor de tela.
  accessibilityLabel: string;
}

// Skeleton da Início e da busca enquanto as pastas carregam.
export function FolderCardsSkeleton({ accessibilityLabel }: FolderCardsSkeletonProps) {
  return (
    <SkeletonGroup accessibilityLabel={accessibilityLabel} className="gap-6">
      {Array.from({ length: FOLDER_COUNT }, (_, folder) => (
        <View key={folder} className="gap-3 rounded-[24px] bg-surface p-3">
          <View className="h-8 justify-center pl-1">
            <SkeletonBar className="h-[18px] w-1/2 rounded-[6px]" />
          </View>
          {Array.from({ length: BOARD_ROWS }, (_, row) => (
            <View key={row} className="flex-row gap-2">
              <SkeletonBar className="h-[64px] flex-1 rounded-[12px]" />
              <SkeletonBar className="h-[64px] flex-1 rounded-[12px]" />
            </View>
          ))}
        </View>
      ))}
    </SkeletonGroup>
  );
}
