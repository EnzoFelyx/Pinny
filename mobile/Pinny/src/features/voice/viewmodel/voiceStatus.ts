import { ptBR } from '@/i18n/pt-BR';

const text = ptBR.voice;

// checking: lendo se dá para ouvir · unavailable: sem português no aparelho · denied: microfone
// negado · ready: esperando o toque no microfone · listening · thinking: montando o cartão ·
// preview: a prévia com "Confirmar" e "Editar".
export type VoicePhase =
  'checking' | 'unavailable' | 'denied' | 'ready' | 'listening' | 'thinking' | 'preview';

export interface VoiceBlocked {
  title: string;
  message: string;
  // Microfone negado: "Abrir Ajustes" (sem o português no aparelho, só escrever).
  canOpenSettings: boolean;
}

// Texto embaixo da onda: "Ouvindo…", "Montando o seu cartão…", "Tudo anotado · 0:08" ou o
// convite para falar.
export function voiceStatusText(phase: VoicePhase, elapsed: string | null): string {
  if (phase === 'listening') return text.listening;
  if (phase === 'thinking') return text.thinking;
  if (phase === 'preview' && elapsed) return text.done(elapsed);
  return text.tapToSpeak;
}

// Quando não dá para falar: o bloco que explica e o caminho para escrever o cartão.
export function voiceBlocked(phase: VoicePhase): VoiceBlocked | null {
  if (phase === 'unavailable') {
    return {
      title: text.unavailableTitle,
      message: text.unavailableMessage,
      canOpenSettings: false,
    };
  }
  if (phase === 'denied') {
    return { title: text.deniedTitle, message: text.deniedMessage, canOpenSettings: true };
  }
  return null;
}

const SECOND_MS = 1000;
const SECONDS_PER_MINUTE = 60;

// Duração da fala: "0:08".
export function formatElapsed(ms: number): string {
  const seconds = Math.round(ms / SECOND_MS);
  const minutes = Math.floor(seconds / SECONDS_PER_MINUTE);
  return `${minutes}:${String(seconds % SECONDS_PER_MINUTE).padStart(2, '0')}`;
}
