import type { ReactNode } from 'react';
import { type StyleProp, View, type ViewStyle } from 'react-native';

// Os componentes do @expo/ui/swift-ui que o app usa, refeitos para a web (o metro.config.js troca o
// pacote por esta pasta só no navegador). As telas não mudam: no iPhone continuam os menus e os
// seletores do sistema.
export { ContextMenu } from './ContextMenu';
export { DatePicker } from './DatePicker';
export { Button, Divider, Image, Menu, Rectangle } from './menus';
export { Picker, Text } from './Picker';

interface HostProps {
  style?: StyleProp<ViewStyle>;
  matchContents?: boolean | { vertical?: boolean; horizontal?: boolean };
  children: ReactNode;
}

export function Host({ style, children }: HostProps) {
  return <View style={style}>{children}</View>;
}

export function RNHostView({ children }: Pick<HostProps, 'matchContents' | 'children'>) {
  return children;
}
