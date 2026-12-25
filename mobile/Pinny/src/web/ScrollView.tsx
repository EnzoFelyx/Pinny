import type { ScrollViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScrollView as BaseScrollView } from 'react-native-web';

// O navegador não conhece o contentInsetAdjustmentBehavior. Com "automatic", o iOS põe a área segura
// do topo dentro do conteúdo, que rola por baixo da barra de status transparente: aqui é igual.
export function ScrollView({
  contentInsetAdjustmentBehavior,
  contentContainerStyle,
  ...props
}: ScrollViewProps) {
  const { top } = useSafeAreaInsets();
  const marginTop = contentInsetAdjustmentBehavior === 'automatic' ? top : 0;

  return (
    <BaseScrollView {...props} contentContainerStyle={[contentContainerStyle, { marginTop }]} />
  );
}
