import { type ComponentRef, type ReactNode, useEffect, useRef } from 'react';
import { StyleSheet, type View } from 'react-native';
import Animated, { FadeIn, FadeOut, SlideInRight, SlideOutRight } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, duration } from '@/theme';

// Na tela cheia do navegador não há área segura: esta margem fica no lugar dela.
const SCREEN_MARGIN = 12;

export type LayerKind = 'screen' | 'transparent';

interface StackLayerProps {
  kind: LayerKind;
  // Na frente: recebe toques e teclado. As de trás ficam montadas, sem foco.
  isFront: boolean;
  isHidden: boolean;
  // A primeira tela não entra deslizando.
  isAnimated: boolean;
  children: ReactNode;
}

// Tira do teclado e do leitor de tela o que está atrás da tela da frente.
export function useInert(isInert: boolean) {
  const ref = useRef<ComponentRef<typeof View>>(null);
  useEffect(() => {
    // Na web, a ref de um View é o elemento da página.
    const element: unknown = ref.current;
    if (element instanceof HTMLElement) element.inert = isInert;
  }, [isInert]);
  return ref;
}

// Uma tela da pilha na web: entra da direita e sai por onde veio, como no iOS (a transparente só
// aparece e some).
export function StackLayer({ kind, isFront, isHidden, isAnimated, children }: StackLayerProps) {
  const ref = useInert(!isFront);
  const insets = useSafeAreaInsets();
  const isScreen = kind === 'screen';
  const entering = isScreen ? SlideInRight : FadeIn;
  const exiting = isScreen ? SlideOutRight : FadeOut;

  return (
    <Animated.View
      ref={ref}
      entering={isAnimated ? entering.duration(duration.normal) : undefined}
      exiting={isAnimated ? exiting.duration(duration.normal) : undefined}
      style={[
        StyleSheet.absoluteFill,
        isScreen ? styles.screen : null,
        isScreen && insets.top === 0 ? styles.topMargin : null,
        isScreen && insets.bottom === 0 ? styles.bottomMargin : null,
        isHidden ? styles.hidden : null,
      ]}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.background },
  topMargin: { paddingTop: SCREEN_MARGIN },
  bottomMargin: { paddingBottom: SCREEN_MARGIN },
  hidden: { display: 'none' },
});
