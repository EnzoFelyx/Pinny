import {
  type DerivedValue,
  type SharedValue,
  useAnimatedReaction,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

interface ListHeightOptions {
  // Altura final da lista, na ordem de agora (muda de uma vez).
  contentHeight: DerivedValue<number>;
  // Cartão segurado (null = sem arraste).
  activeId: SharedValue<string | null>;
  // A mesma duração com que os cartões deslizam.
  reorderDuration: number;
}

// Altura da lista na tela. Quando o cartão segurado sai da coluna, a lista encolhe junto com os
// cartões que sobem para fechar o espaço: de uma vez, o "Adicionar cartão" passaria por cima do
// último deles. Ao crescer, e fora de um arraste, vai direto (o espaço novo já nasce livre).
export function useListHeight({ contentHeight, activeId, reorderDuration }: ListHeightOptions) {
  const listHeight = useSharedValue(0);

  useAnimatedReaction(
    () => contentHeight.get(),
    (next, previous) => {
      const isClosingGap = activeId.get() !== null && previous !== null && next < previous;
      listHeight.set(isClosingGap ? withTiming(next, { duration: reorderDuration }) : next);
    },
  );

  return listHeight;
}
