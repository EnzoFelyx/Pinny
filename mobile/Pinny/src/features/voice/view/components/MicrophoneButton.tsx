import { Check, Mic, Sparkles, Square } from 'lucide-react-native';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { useReducedMotion } from '@/hooks/useReducedMotion';
import { ptBR } from '@/i18n/pt-BR';
import { colors, voiceWave } from '@/theme';

import type { MicrophoneState } from '../../viewmodel/voiceStatus';

const text = ptBR.voice;
const ICON_SIZE = 36;

// Cada estado com o próprio ícone, cor e rótulo: depois da fala, o microfone deixa de parecer
// ligado (estrelinhas enquanto monta; check em menta quando a prévia está pronta).
const LOOK = {
  idle: { Icon: Mic, circle: 'bg-lavender', color: colors.primary, label: text.micStart },
  listening: { Icon: Square, circle: 'bg-lavender', color: colors.primary, label: text.micStop },
  thinking: {
    Icon: Sparkles,
    circle: 'bg-lavender',
    color: colors.primary,
    label: text.micThinking,
  },
  done: { Icon: Check, circle: 'bg-mint', color: colors.mintInk, label: text.micAgain },
} as const;

interface MicrophoneButtonProps {
  state: MicrophoneState;
  disabled: boolean;
  onPress: () => void;
}

// Microfone grande do Figma: o círculo dentro do halo claro. O halo só aparece enquanto ouve, e
// respira; com "Reduzir movimento", fica parado. Enquanto o cartão é montado, o botão não responde.
export function MicrophoneButton({ state, disabled, onPress }: MicrophoneButtonProps) {
  const scale = useSharedValue(1);
  const haloOpacity = useSharedValue(0);
  const isMotionReduced = useReducedMotion();
  const isListening = state === 'listening';

  useEffect(() => {
    haloOpacity.set(withTiming(isListening ? 1 : 0, { duration: voiceWave.stepMs }));
    if (isListening && !isMotionReduced) {
      scale.set(
        withRepeat(withTiming(voiceWave.haloScale, { duration: voiceWave.haloMs }), -1, true),
      );
    } else {
      cancelAnimation(scale);
      scale.set(withTiming(1, { duration: voiceWave.stepMs }));
    }
  }, [isListening, isMotionReduced, scale, haloOpacity]);

  const haloStyle = useAnimatedStyle(() => ({
    opacity: haloOpacity.get(),
    transform: [{ scale: scale.get() }],
  }));
  const { Icon, circle, color, label } = LOOK[state];
  const isBusy = state === 'thinking';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: disabled || isBusy, busy: isBusy }}
      disabled={disabled || isBusy}
      onPress={onPress}
      className={`size-[110px] items-center justify-center ${disabled ? 'opacity-40' : ''}`}
    >
      <Animated.View style={[styles.halo, haloStyle]} />
      <View className={`size-[82px] items-center justify-center rounded-full ${circle}`}>
        <Icon size={ICON_SIZE} color={color} />
      </View>
    </Pressable>
  );
}

// Escala e opacidade animadas pelo Reanimated (REGRAS.md, regra 5).
const styles = StyleSheet.create({
  halo: {
    ...StyleSheet.absoluteFill,
    borderRadius: 55,
    backgroundColor: colors.secondary,
  },
});
