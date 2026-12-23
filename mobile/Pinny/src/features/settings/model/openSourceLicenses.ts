// Bibliotecas de código aberto que o app usa (dependencies do package.json) e a licença de cada
// uma, lida do package.json delas. Um teste confere que nenhuma dependência fica de fora.
export interface OpenSourceLicense {
  name: string;
  license: string;
}

const MIT = 'MIT';

export const OPEN_SOURCE_LICENSES: readonly OpenSourceLicense[] = [
  { name: '@expo-google-fonts/nunito', license: 'MIT e SIL OFL 1.1 (a fonte Nunito)' },
  { name: '@expo/ui', license: MIT },
  { name: 'drizzle-orm', license: 'Apache-2.0' },
  { name: 'drizzle-zod', license: 'Apache-2.0' },
  { name: 'expo', license: MIT },
  { name: 'expo-calendar', license: MIT },
  { name: 'expo-constants', license: MIT },
  { name: 'expo-crypto', license: MIT },
  { name: 'expo-dev-client', license: MIT },
  { name: 'expo-file-system', license: MIT },
  { name: 'expo-font', license: MIT },
  { name: 'expo-glass-effect', license: MIT },
  { name: 'expo-haptics', license: MIT },
  { name: 'expo-image-manipulator', license: MIT },
  { name: 'expo-image-picker', license: MIT },
  { name: 'expo-linking', license: MIT },
  { name: 'expo-notifications', license: MIT },
  { name: 'expo-router', license: MIT },
  { name: 'expo-sensors', license: MIT },
  { name: 'expo-speech-recognition', license: MIT },
  { name: 'expo-splash-screen', license: MIT },
  { name: 'expo-sqlite', license: MIT },
  { name: 'expo-status-bar', license: MIT },
  { name: 'expo-system-ui', license: MIT },
  { name: 'lucide-react-native', license: 'ISC' },
  { name: 'nativewind', license: MIT },
  { name: 'react', license: MIT },
  { name: 'react-dom', license: MIT },
  { name: 'react-native', license: MIT },
  { name: 'react-native-gesture-handler', license: MIT },
  { name: 'react-native-reanimated', license: MIT },
  { name: 'react-native-safe-area-context', license: MIT },
  { name: 'react-native-screens', license: MIT },
  { name: 'react-native-svg', license: MIT },
  { name: 'react-native-web', license: MIT },
  { name: 'react-native-worklets', license: MIT },
  { name: 'zod', license: MIT },
];
