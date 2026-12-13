import { ExpoSpeechRecognitionModule } from 'expo-speech-recognition';
import { Linking } from 'react-native';

import { VOICE_PAUSE_MS, VOICE_START_TIMEOUT_MS } from '@/constants/limits';

import { createSpeechTranscript } from './speechTranscript';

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

// Modo contínuo com o tempo controlado pelo app (o iOS pararia em 3 s sem fala): tempo para
// começar a falar e, depois, a pausa que encerra. Parar entrega a transcrição final.
let silenceTimer: ReturnType<typeof setTimeout> | undefined;
const transcript = createSpeechTranscript();
// A frase ouvida até agora nesta escuta.
let heard = '';

function clearSilence() {
  clearTimeout(silenceTimer);
  silenceTimer = undefined;
}

function stopAfter(ms: number) {
  clearSilence();
  silenceTimer = setTimeout(() => ExpoSpeechRecognitionModule.stop(), ms);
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
      ExpoSpeechRecognitionModule.addListener('start', () => {
        stopAfter(VOICE_START_TIMEOUT_MS);
        listeners.onStart();
      }),
      ExpoSpeechRecognitionModule.addListener('result', (event) => {
        const previous = heard;
        heard = transcript.add(event.results[0]?.transcript ?? '', event.isFinal);
        // Só texto novo conta como fala: depois da pausa, o iOS ainda manda resultados repetidos
        // (fechando a frase), e eles não podem adiar o fim da escuta.
        if (heard !== '' && heard !== previous) stopAfter(VOICE_PAUSE_MS);
        listeners.onResult(heard, event.isFinal);
      }),
      ExpoSpeechRecognitionModule.addListener('volumechange', (event) =>
        listeners.onVolume(event.value),
      ),
      ExpoSpeechRecognitionModule.addListener('error', (event) => {
        // "aborted" vem do nosso próprio abort() (ao sair da tela): não é falha para mostrar.
        clearSilence();
        if (event.error === 'aborted') return;
        // O código e a mensagem do iOS ficam no log, para diagnosticar falhas no aparelho.
        console.warn(`Reconhecimento de fala: ${event.error} (${event.message})`);
        listeners.onError(toSpeechError(event.error));
      }),
      ExpoSpeechRecognitionModule.addListener('end', () => {
        clearSilence();
        listeners.onEnd();
      }),
    ];
    return () => subscriptions.forEach((subscription) => subscription.remove());
  },

  start() {
    transcript.reset();
    heard = '';
    ExpoSpeechRecognitionModule.start({
      lang: LANGUAGE,
      interimResults: true,
      continuous: true,
      requiresOnDeviceRecognition: true,
      addsPunctuation: true,
      iosTaskHint: 'dictation',
      recordingOptions: { persist: false },
      volumeChangeEventOptions: { enabled: true, intervalMillis: VOLUME_INTERVAL_MS },
    });
  },

  stop() {
    clearSilence();
    ExpoSpeechRecognitionModule.stop();
  },

  abort() {
    clearSilence();
    ExpoSpeechRecognitionModule.abort();
  },

  openSettings() {
    return Linking.openSettings();
  },
};
