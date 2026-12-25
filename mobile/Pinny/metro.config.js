const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

// Migrações do Drizzle (.sql) precisam ser resolvidas pelo Metro.
config.resolver.sourceExts.push('sql');
// SQLite em WebAssembly, usado só na web.
config.resolver.assetExts.push('wasm');

const webFile = (file) => path.join(__dirname, 'src/web', file);
const waSqliteFile = (file) =>
  path.join(path.dirname(require.resolve('expo-sqlite/package.json')), 'web/wa-sqlite', file);

// Só na web: o que é nativo do iOS troca de pacote aqui, e as telas continuam as mesmas.
const WEB_MODULES = {
  '@expo/ui/swift-ui': webFile('swiftUi/index.tsx'),
  '@expo/ui/swift-ui/modifiers': webFile('swiftUi/modifiers.ts'),
  // O pacote não publica estes arquivos no "exports": o caminho é o de dentro da pasta dele.
  'pinny-wa-sqlite': waSqliteFile('wa-sqlite.js'),
  'pinny-wa-sqlite.wasm': waSqliteFile('wa-sqlite.wasm'),
};
// Só para o código do app: o react-native-web com Alert, ActionSheetIOS e ScrollView próprios (o Babel do Expo troca o
// import de 'react-native' por estes caminhos). Os pacotes recebem o original.
const WEB_APP_MODULES = {
  'react-native': webFile('reactNative.tsx'),
  'react-native-web/dist/index': webFile('reactNative.tsx'),
  'react-native-web/dist/exports/Alert': webFile('dialogs/alertModule.ts'),
  'react-native-web/dist/exports/ScrollView': webFile('scrollViewModule.ts'),
};
// Usa o ScrollView original por dentro: não pode receber a si mesmo.
const WEB_SCROLL_VIEW = webFile('ScrollView.tsx');
const WEB_STACK_VIEW = webFile('navigation/NativeStackView.tsx');
const EXPO_STACK_VIEW = path.join('native-stack', 'views', 'NativeStackView.js');
const APP_SOURCE = path.join(__dirname, 'src') + path.sep;

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (platform !== 'web') return context.resolveRequest(context, moduleName, platform);

  if (WEB_MODULES[moduleName]) {
    return context.resolveRequest(context, WEB_MODULES[moduleName], platform);
  }
  const isAppFile =
    context.originModulePath.startsWith(APP_SOURCE) && context.originModulePath !== WEB_SCROLL_VIEW;
  if (WEB_APP_MODULES[moduleName] && isAppFile) {
    return { type: 'sourceFile', filePath: WEB_APP_MODULES[moduleName] };
  }
  const resolved = context.resolveRequest(context, moduleName, platform);
  // A pilha do Expo Router não tem folhas nem animação na web.
  if (resolved.type === 'sourceFile' && resolved.filePath.endsWith(EXPO_STACK_VIEW)) {
    return { type: 'sourceFile', filePath: WEB_STACK_VIEW };
  }
  return resolved;
};

module.exports = withNativeWind(config, { input: './src/global.css' });
