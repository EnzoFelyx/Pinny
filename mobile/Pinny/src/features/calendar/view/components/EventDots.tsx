import { StyleSheet, View } from 'react-native';

const DOT_SIZE = 6;

interface EventDotsProps {
  colors: readonly string[];
}

// Pontinhos dos eventos do iPhone num dia (um por calendário, na cor dele). Decorativos: a leitura
// do dia já diz quantos eventos há. Sem eventos, o espaço continua (os dias não pulam).
export function EventDots({ colors }: EventDotsProps) {
  return (
    <View className="h-1.5 flex-row gap-0.5">
      {colors.map((color) => (
        // A cor vem do calendário do iPhone (dado do usuário): style, não className.
        <View key={color} style={[styles.dot, { backgroundColor: color }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  dot: { width: DOT_SIZE, height: DOT_SIZE, borderRadius: DOT_SIZE / 2 },
});
