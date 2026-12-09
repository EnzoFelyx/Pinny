import { toSpeechError } from './speechService';

describe('toSpeechError', () => {
  test('keeps the errors the screen handles on its own', () => {
    expect(toSpeechError('no-speech')).toBe('no-speech');
    expect(toSpeechError('not-allowed')).toBe('not-allowed');
    expect(toSpeechError('interrupted')).toBe('interrupted');
  });

  test('treats dictation off or a missing language as voice unavailable', () => {
    expect(toSpeechError('service-not-allowed')).toBe('unavailable');
    expect(toSpeechError('language-not-supported')).toBe('unavailable');
  });

  test('turns any other failure into a generic error', () => {
    expect(toSpeechError('audio-capture')).toBe('other');
    expect(toSpeechError('busy')).toBe('other');
  });
});
