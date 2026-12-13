// Junta a fala em modo contínuo. No iOS 18 ou mais novo, a transcrição recomeça depois de cada
// pausa: o trecho fechado chega com isFinal, e os próximos resultados trazem só o trecho novo.
// No iOS mais antigo, cada resultado já traz a fala inteira e o isFinal só vem no fim; os dois
// casos dão a mesma frase.
export interface SpeechTranscript {
  reset(): void;
  // Devolve a frase inteira até agora.
  add(text: string, isFinal: boolean): string;
}

export function createSpeechTranscript(): SpeechTranscript {
  let committed = '';
  let lastFinal = '';
  return {
    reset() {
      committed = '';
      lastFinal = '';
    },
    add(text, isFinal) {
      const piece = text.trim();
      // O resultado final ao parar às vezes repete o último trecho já fechado.
      if (isFinal && piece !== '' && piece === lastFinal) return committed;
      const full = [committed, piece].filter((part) => part !== '').join(' ');
      if (isFinal) {
        committed = full;
        lastFinal = piece;
      }
      return full;
    },
  };
}
