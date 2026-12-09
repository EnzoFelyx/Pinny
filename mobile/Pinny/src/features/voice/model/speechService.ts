import { ExpoSpeechRecognitionModule } from 'expo-speech-recognition';
import { Linking } from 'react-native';

// Reconhecimento de fala do próprio iOS (expo-speech-recognition, decisão do autor de
// 2026-12-08), sempre no aparelho: nada da fala sai do celular, e por isso basta a permissão do
// microfone (a de "reconhecimento de fala" do iOS é para mandar o áudio aos servidores da Apple).
// O áudio não é gravado em arquivo.

const LANGUAGE = 'pt-BR';
// Intervalo dos avisos de volume (a onda sonora da tela).
const VOLUME_INTERVAL_MS = 100;

export type SpeechAccess = 'granted' | 'denied' | 'undetermined';

// Erros que a tela trata de jeitos diferentes; o resto vira "other". "unavailable": o iPhone não
// consegue reconhecer português no aparelho agora (Ditado ou Siri desligados, modelo faltando).
export type SpeechError = 'no-speech' | 'not-allowed' | 'interrupted' | 'unavailable' | 'other';

export interface SpeechListeners {
  onStart(): void;
  // A transcrição até agora (isFinal = a última da fala).
  onResult(transcript: string, isFinal: boolean): void;
  // Volume da voz de -2 a 10 (até 0 = silêncio).
  onVolume(level: number): void;
  onError(error: SpeechError): void;
  // Sempre o último aviso, inclusive depois de um erro.
  onEnd(): void;
}

export interface SpeechService {
  // O iPhone reconhece português no aparelho (o modelo de pt-BR está instalado).
  isAvailable(): Promise<boolean>;
  getAccess(): Promise<SpeechAccess>;
  requestAccess(): Promise<boolean>;
  // Devolve a função que para de ouvir os avisos.
  listen(listeners: SpeechListeners): () => void;
  start(): void;
  // Para de ouvir e entrega a transcrição final.
  stop(): void;
  // Cancela sem a transcrição final.
  abort(): void;
  openSettings(): Promise<void>;
}

const toLanguageTag = (locale: string) => locale.replace('_', '-');

function toAccess(status: string): SpeechAccess {
  if (status === 'granted') return 'granted';
  if (status === 'denied') return 'denied';
  return 'undetermined';
}

// Códigos da biblioteca que dizem que o reconhecimento no aparelho não está pronto.
const UNAVAILABLE_CODES: readonly string[] = ['service-not-allowed', 'language-not-supported'];

export function toSpeechError(code: string): SpeechError {
  if (code === 'no-speech' || code === 'not-allowed' || code === 'interrupted') return code;
  return UNAVAILABLE_CODES.includes(code) ? 'unavailable' : 'other';
}

export const speechService: SpeechService = {
  async isAvailable() {
    if (
      !ExpoSpeechRecognitionModule.isRecognitionAvailable() ||
      !ExpoSpeechRecognitionModule.supportsOnDeviceRecognition()
    ) {
      return false;
    }
    const { installedLocales } = await ExpoSpeechRecognitionModule.getSupportedLocales({});
    return installedLocales.map(toLanguageTag).includes(LANGUAGE);
  },

  async getAccess() {
    const permission = await ExpoSpeechRecognitionModule.getMicrophonePermissionsAsync();
    return toAccess(permission.status);
  },

  async requestAccess() {
    const permission = await ExpoSpeechRecognitionModule.requestMicrophonePermissionsAsync();
    return permission.granted;
  },

  listen(listeners) {
    const subscriptions = [
      ExpoSpeechRecognitionModule.addListener('start', () => listeners.onStart()),
      ExpoSpeechRecognitionModule.addListener('result', (event) =>
        listeners.onResult(event.results[0]?.transcript ?? '', event.isFinal),
      ),
      ExpoSpeechRecognitionModule.addListener('volumechange', (event) =>
        listeners.onVolume(event.value),
      ),
      ExpoSpeechRecognitionModule.addListener('error', (event) => {
        // "aborted" vem do nosso próprio abort() (ao sair da tela): não é falha para mostrar.
        if (event.error === 'aborted') return;
        // O código e a mensagem do iOS ficam no log, para diagnosticar falhas no aparelho.
        console.warn(`Reconhecimento de fala: ${event.error} (${event.message})`);
        listeners.onError(toSpeechError(event.error));
      }),
      ExpoSpeechRecognitionModule.addListener('end', () => listeners.onEnd()),
    ];
    return () => subscriptions.forEach((subscription) => subscription.remove());
  },

  start() {
    ExpoSpeechRecognitionModule.start({
      lang: LANGUAGE,
      interimResults: true,
      continuous: false,
      requiresOnDeviceRecognition: true,
      addsPunctuation: true,
      iosTaskHint: 'dictation',
      recordingOptions: { persist: false },
      volumeChangeEventOptions: { enabled: true, intervalMillis: VOLUME_INTERVAL_MS },
    });
  },

  stop() {
    ExpoSpeechRecognitionModule.stop();
  },

  abort() {
    ExpoSpeechRecognitionModule.abort();
  },

  openSettings() {
    return Linking.openSettings();
  },
};
