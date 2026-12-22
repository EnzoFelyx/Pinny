// Mocks dos módulos nativos que não rodam no Jest (Node). Ficam todos aqui.
import { setUpTests } from 'react-native-reanimated';

// Animações: sem a UI thread nativa, o Reanimated roda em JavaScript (o resolver do
// jest.config.js escolhe os arquivos certos) e setUpTests registra os matchers de estilo animado.
setUpTests();

// IDs: o mesmo formato (UUID v4), gerado pelo Node.
jest.mock('expo-crypto', () => {
  const { randomUUID } = jest.requireActual<typeof import('crypto')>('crypto');
  return { randomUUID: () => randomUUID() };
});

// Banco: o app abre o arquivo pinny.db pelo expo-sqlite; nos testes, um SQLite em memória com as
// migrações de verdade (um por arquivo de teste). Testes de repositório criam o próprio banco
// com createTestDatabase() e o passam à fábrica do repositório.
jest.mock('@/db/client', () => {
  const { createTestDatabase } =
    jest.requireActual<typeof import('./testDatabase')>('./testDatabase');
  return { DATABASE_NAME: 'pinny-test.db', db: createTestDatabase() };
});

// Arquivos: as fotos ficam na pasta de documentos do app; nos testes, um endereço de mentira.
jest.mock('expo-file-system', () => {
  const documentUri = 'file:///documents/';
  return {
    Paths: { document: { uri: documentUri } },
    File: class {
      uri: string;
      // Nenhum arquivo existe de verdade nos testes (o tamanho da foto fica de fora).
      exists = false;
      size = 0;
      constructor(directory: { uri: string }, path: string) {
        this.uri = `${directory.uri}${path}`;
      }
    },
  };
});

// Aviso de mudança do banco: o expo-sqlite não roda no Jest; os testes avisam com
// emitDataChange() (src/test/dataChanges.ts).
jest.mock('@/db/changes', () => jest.requireActual('./dataChanges'));

// Navegação: sem navegador nos testes de ViewModel. As funções viram jest.fn() para os testes
// conferirem se a tela fechou (router.back) ou travou o fechar (usePreventRemove).
jest.mock('expo-router', () => ({
  router: {
    back: jest.fn(),
    canGoBack: jest.fn(() => true),
    push: jest.fn(),
    replace: jest.fn(),
  },
  useFocusEffect: jest.fn(),
  usePreventRemove: jest.fn(),
}));

// Chacoalhar: sem acelerômetro nem a opção do iOS nos testes. Sem chacoalhar, o aviso de desfazer
// sempre traz o botão "Desfazer" (o que os testes conferem no snackbar).
jest.mock('expo-sensors', () => ({
  Accelerometer: {
    isAvailableAsync: () => Promise.resolve(false),
    setUpdateInterval: jest.fn(),
    addListener: () => ({ remove: jest.fn() }),
  },
}));
jest.mock('@/modules/shake-to-undo', () => ({
  isShakeToUndoEnabledAsync: () => Promise.resolve(false),
}));

// IA da Apple: no Jest, indisponível (a voz cai nas regras). O aiInterpreter tem testes próprios
// com um motor de mentira.
jest.mock('@/modules/apple-intelligence', () => ({
  getAppleIntelligenceAvailabilityAsync: () => Promise.resolve('unsupported'),
  suggestCardAsync: () => Promise.reject(new Error('IA indisponível no Jest.')),
}));

// Câmera e galeria: os testes de ViewModel trocam o photoService inteiro; estes mocks só deixam o
// arquivo dele ser importado.
jest.mock('expo-image-picker', () => ({
  launchCameraAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
  getCameraPermissionsAsync: jest.fn(),
  requestCameraPermissionsAsync: jest.fn(),
}));
jest.mock('expo-image-manipulator', () => ({
  ImageManipulator: { manipulate: jest.fn() },
  SaveFormat: { JPEG: 'jpeg' },
}));

// Notificações locais: sem pedido do sistema nos testes (a permissão começa "undetermined"). Os
// testes do agendador usam um NotificationService de mentira; este mock só deixa o módulo ser
// importado e o handler ser registrado.
jest.mock('expo-notifications', () => ({
  PermissionStatus: { GRANTED: 'granted', DENIED: 'denied', UNDETERMINED: 'undetermined' },
  SchedulableTriggerInputTypes: { DATE: 'date' },
  setNotificationHandler: jest.fn(),
  getPermissionsAsync: jest.fn(() => Promise.resolve({ status: 'undetermined', granted: false })),
  requestPermissionsAsync: jest.fn(() => Promise.resolve({ status: 'granted', granted: true })),
  getAllScheduledNotificationsAsync: jest.fn(() => Promise.resolve([])),
  scheduleNotificationAsync: jest.fn(() => Promise.resolve('')),
  cancelScheduledNotificationAsync: jest.fn(() => Promise.resolve()),
  getLastNotificationResponse: jest.fn(() => null),
  clearLastNotificationResponse: jest.fn(),
  addNotificationResponseReceivedListener: jest.fn(() => ({ remove: jest.fn() })),
}));

// Calendário do iPhone: sem acesso e sem calendários. Os testes da sincronização usam um
// serviço de mentira (CalendarService), não este mock.
// Reconhecimento de fala: sem aparelho no Jest; cada teste troca o speechService com jest.mock.
jest.mock('expo-speech-recognition', () => ({
  ExpoSpeechRecognitionModule: {
    isRecognitionAvailable: jest.fn(() => true),
    supportsOnDeviceRecognition: jest.fn(() => true),
    getSupportedLocales: jest.fn(() => Promise.resolve({ locales: [], installedLocales: [] })),
    getMicrophonePermissionsAsync: jest.fn(() => Promise.resolve({ status: 'undetermined' })),
    requestMicrophonePermissionsAsync: jest.fn(() => Promise.resolve({ granted: false })),
    addListener: jest.fn(() => ({ remove: jest.fn() })),
    start: jest.fn(),
    stop: jest.fn(),
    abort: jest.fn(),
  },
}));

jest.mock('expo-calendar', () => ({
  EntityTypes: { EVENT: 'event', REMINDER: 'reminder' },
  CalendarType: { BIRTHDAYS: 'birthdays', SUBSCRIBED: 'subscribed', LOCAL: 'local' },
  getCalendars: jest.fn(() => Promise.resolve([])),
  listEvents: jest.fn(() => Promise.resolve([])),
  getCalendarPermissions: jest.fn(() => Promise.resolve({ granted: false, canAskAgain: true })),
  requestCalendarPermissions: jest.fn(() => Promise.resolve({ granted: true, canAskAgain: true })),
  getDefaultCalendarSync: jest.fn(() => ({ source: { id: 'source', name: 'iCloud' } })),
  createCalendar: jest.fn(() => Promise.resolve({ id: 'calendar' })),
  ExpoCalendar: { get: jest.fn(() => Promise.reject(new Error('missing'))) },
  ExpoCalendarEvent: { get: jest.fn(() => Promise.reject(new Error('missing'))) },
}));

// Área segura (entalhe e indicador de início): o mock publicado pela própria biblioteca, com
// margens zeradas.
jest.mock('react-native-safe-area-context', () => {
  const mock = jest.requireActual<{ default: object }>('react-native-safe-area-context/jest/mock');
  return mock.default;
});
