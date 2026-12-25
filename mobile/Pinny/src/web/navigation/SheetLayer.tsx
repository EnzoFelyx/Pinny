import { type ReactNode, useEffect } from 'react';
import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ptBR } from '@/i18n/pt-BR';
import { colors, duration, shadows } from '@/theme';

import { useInert } from './StackLayer';

const MAX_WIDTH = 520;
const MAX_HEIGHT = '92%';
const RADIUS = 28;
const MIN_BOTTOM = 12;
const TEXT_FIELD = 'input:not([type]), input[type="text"], textarea';

interface SheetLayerProps {
  isFront: boolean;
  // Fração da tela (folha com lista, que rola por dentro); null = a altura do conteúdo.
  heightFraction: number | null;
  onClose: () => void;
  children: ReactNode;
}

// Folha na web, no lugar do formSheet do iOS: sobe de baixo, com o puxador, e fecha ao tocar fora,
// no puxador ou com Esc.
export function SheetLayer({ isFront, heightFraction, onClose, children }: SheetLayerProps) {
  const ref = useInert(!isFront);
  const insets = useSafeAreaInsets();

  // O Reanimated esconde a folha até a animação começar, e o navegador não foca um campo escondido:
  // o autoFocus do campo de nome se perderia.
  useEffect(() => {
    const timer = setTimeout(() => {
      const sheet: unknown = ref.current;
      if (!(sheet instanceof HTMLElement) || sheet.contains(document.activeElement)) return;
      sheet.querySelector<HTMLElement>(TEXT_FIELD)?.focus({ preventScroll: true });
    }, duration.fast);
    return () => clearTimeout(timer);
  }, [ref]);

  useEffect(() => {
    if (!isFront) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      // Com um menu ou alerta aberto por cima, o foco está nele: o Esc fecha só ele.
      const focused = document.activeElement;
      const sheet: unknown = ref.current;
      const isFocusElsewhere = sheet instanceof HTMLElement && !sheet.contains(focused);
      if (focused !== document.body && isFocusElsewhere) return;
      onClose();
    };
    // Na captura: o campo de texto não deixa a tecla passar. No keyup, como o Modal da web.
    document.addEventListener('keyup', closeOnEscape, true);
    return () => document.removeEventListener('keyup', closeOnEscape, true);
  }, [isFront, onClose, ref]);

  const size: ViewStyle | null =
    heightFraction === null ? null : { height: `${heightFraction * 100}%` };

  return (
    <View ref={ref} style={StyleSheet.absoluteFill} className="items-center justify-end">
      <Animated.View
        entering={FadeIn.duration(duration.normal)}
        exiting={FadeOut.duration(duration.normal)}
        style={StyleSheet.absoluteFill}
      >
        <Pressable
          accessibilityElementsHidden
          tabIndex={-1}
          onPress={onClose}
          style={StyleSheet.absoluteFill}
          className="bg-overlay"
        />
      </Animated.View>
      <Animated.View
        accessibilityViewIsModal
        role="dialog"
        entering={SlideInDown.duration(duration.normal)}
        exiting={SlideOutDown.duration(duration.normal)}
        style={[styles.sheet, size]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={ptBR.common.close}
          onPress={onClose}
          className="absolute inset-x-0 top-0 z-10 h-6 items-center pt-2"
        >
          <View className="h-1 w-9 rounded-full bg-skeleton" />
        </Pressable>
        <View
          style={
            heightFraction === null
              ? [styles.fitContent, { paddingBottom: Math.max(insets.bottom, MIN_BOTTOM) }]
              : styles.fill
          }
        >
          {children}
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    width: '100%',
    maxWidth: MAX_WIDTH,
    maxHeight: MAX_HEIGHT,
    borderTopLeftRadius: RADIUS,
    borderTopRightRadius: RADIUS,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    boxShadow: shadows.lifted,
  },
  fill: { flex: 1 },
  // Conteúdo mais alto que a tela (ex.: teclado aberto): a folha rola.
  fitContent: { overflowY: 'auto' } as ViewStyle,
});
