import { Mic, Square } from 'lucide-react-native';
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

const text = ptBR.voice;
const ICON_SIZE = 36;

interface MicrophoneButtonProps {
  isListening: boolean;
  disabled: boolean;
  onPress: () => void;
}

// Microfone grande do Figma: o círculo lavanda dentro do halo claro. Enquanto ouve, o halo
// respira e o ícone vira o "parar"; com "Reduzir movimento", o halo fica parado.
export function MicrophoneButton({ isListening, disabled, onPress }: MicrophoneButtonProps) {
  const scale = useSharedValue(1);
  const isMotionReduced = useReducedMotion();

  useEffect(() => {
    if (isListening && !isMotionReduced) {
      scale.set(
        withRepeat(withTiming(voiceWave.haloScale, { duration: voiceWave.haloMs }), -1, true),
      );
    } else {
      cancelAnimation(scale);
      scale.set(withTiming(1, { duration: voiceWave.stepMs }));
    }
  }, [isListening, isMotionReduced, scale]);

  const haloStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  const Icon = isListening ? Square : Mic;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={isListening ? text.micStop : text.micStart}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={`size-[110px] items-center justify-center ${disabled ? 'opacity-40' : ''}`}
    >
      <Animated.View style={[styles.halo, haloStyle]} />
      <View className="size-[82px] items-center justify-center rounded-full bg-lavender">
        <Icon size={ICON_SIZE} color={colors.primary} />
      </View>
    </Pressable>
  );
}

// Escala animada pelo Reanimated (REGRAS.md, regra 5).
const styles = StyleSheet.create({
  halo: {
    ...StyleSheet.absoluteFill,
    borderRadius: 55,
    backgroundColor: colors.secondary,
  },
});
