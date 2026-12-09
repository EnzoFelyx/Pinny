import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { useReducedMotion } from '@/hooks/useReducedMotion';
import { colors, voiceWave } from '@/theme';

const WAVE_HEIGHT = Math.max(...voiceWave.barHeights);

interface SoundWaveProps {
  // Assina o volume da voz (-2 a 10); devolve a função que para de ouvir.
  subscribeVolume: (listener: (level: number) => void) => () => void;
}

function WaveBar({ height, level }: { height: number; level: SharedValue<number> }) {
  const style = useAnimatedStyle(() => ({
    height: height * (voiceWave.minScale + (1 - voiceWave.minScale) * level.get()),
  }));
  return <Animated.View style={[styles.bar, style]} />;
}

// Onda sonora do Figma: as barras crescem com o volume da voz, na UI thread (o volume chega a
// cada 100 ms sem redesenhar a tela). Com "Reduzir movimento", as barras pulam direto para o
// tamanho, sem animar. Decorativa: o VoiceOver lê o estado ("Ouvindo…") no texto de baixo.
export function SoundWave({ subscribeVolume }: SoundWaveProps) {
  const level = useSharedValue(0);
  const isMotionReduced = useReducedMotion();

  useEffect(
    () =>
      subscribeVolume((volume) => {
        const next = Math.min(Math.max(volume, 0) / voiceWave.fullVolume, 1);
        level.set(isMotionReduced ? next : withTiming(next, { duration: voiceWave.stepMs }));
      }),
    [subscribeVolume, level, isMotionReduced],
  );

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      className="flex-row items-center gap-[5px]"
      style={styles.wave}
    >
      {voiceWave.barHeights.map((height, index) => (
        <WaveBar key={index} height={height} level={level} />
      ))}
    </View>
  );
}

// Altura animada pelo Reanimated (REGRAS.md, regra 5).
const styles = StyleSheet.create({
  wave: { height: WAVE_HEIGHT },
  bar: { width: 4, borderRadius: 2, backgroundColor: colors.primary },
});
