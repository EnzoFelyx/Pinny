import type { SpeechAccess, SpeechError, SpeechListeners, SpeechService } from './speechService';

export type { SpeechAccess, SpeechError, SpeechListeners, SpeechService };

// A voz e a IA do Pinny rodam só no iPhone, no aparelho. O reconhecimento dos navegadores manda o
// áudio para um servidor, o contrário do que o app promete, por isso ele não é usado aqui.
export const speechService: SpeechService = {
  isAvailable: () => Promise.resolve(false),
  getAccess: () => Promise.resolve('denied'),
  requestAccess: () => Promise.resolve(false),
  listen: () => () => undefined,
  start: () => undefined,
  stop: () => undefined,
  abort: () => undefined,
  openSettings: () => Promise.resolve(),
};
