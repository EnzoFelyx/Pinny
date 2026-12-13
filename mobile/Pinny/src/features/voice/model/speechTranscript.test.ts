import { createSpeechTranscript } from './speechTranscript';

describe('createSpeechTranscript', () => {
  test('joins the pieces iOS sends after each pause', () => {
    const transcript = createSpeechTranscript();

    transcript.add('Comprar pão', false);
    transcript.add('Comprar pão', true);
    const full = transcript.add(' amanhã cedo', false);

    expect(full).toBe('Comprar pão amanhã cedo');
  });

  test('keeps the whole phrase when each result already carries it', () => {
    const transcript = createSpeechTranscript();

    transcript.add('Comprar', false);
    const full = transcript.add('Comprar pão amanhã', true);

    expect(full).toBe('Comprar pão amanhã');
  });

  test('does not repeat the last piece when the final result sends it again', () => {
    const transcript = createSpeechTranscript();

    transcript.add('Comprar pão', true);
    const full = transcript.add('Comprar pão', true);

    expect(full).toBe('Comprar pão');
  });

  test('starts over after a reset', () => {
    const transcript = createSpeechTranscript();
    transcript.add('Comprar pão', true);

    transcript.reset();

    expect(transcript.add('Ligar', false)).toBe('Ligar');
  });
});
