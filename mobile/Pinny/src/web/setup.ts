import './web.css';

import { cssInterop } from 'nativewind';
import Animated from 'react-native-reanimated';

import { ignoreClickAfterDrag } from './ignoreClickAfterDrag';
import { keepEscapeInApp } from './keepEscapeInApp';

// Na web, o NativeWind só entende className nos componentes do React Native: os animados precisam
// ser registrados aqui, senão perdem o estilo.
for (const component of [Animated.View, Animated.Text, Animated.ScrollView]) {
  cssInterop(component, { className: 'style' });
}

ignoreClickAfterDrag();
keepEscapeInApp();
