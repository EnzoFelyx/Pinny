import { speechService, toSpeechError } from './speechService';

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

describe('speechService listening time', () => {
  type Handler = (event?: unknown) => void;
  const native = jest.requireMock('expo-speech-recognition').ExpoSpeechRecognitionModule as {
    addListener: jest.Mock;
    stop: jest.Mock;
  };
  const handlers: Record<string, Handler> = {};
  const listeners = {
    onStart: jest.fn(),
    onResult: jest.fn(),
    onVolume: jest.fn(),
    onError: jest.fn(),
    onEnd: jest.fn(),
  };
  let stopListening: () => void;

  beforeEach(() => {
    jest.useFakeTimers();
    native.stop.mockClear();
    native.addListener.mockImplementation((name: string, handler: Handler) => {
      handlers[name] = handler;
      return { remove: jest.fn() };
    });
    stopListening = speechService.listen(listeners);
    speechService.start();
    handlers.start?.();
  });

  afterEach(() => {
    stopListening();
    jest.useRealTimers();
  });

  const result = (transcript: string) =>
    handlers.result?.({ isFinal: false, results: [{ transcript }] });

  test('waits 5 seconds for the person to start talking', () => {
    jest.advanceTimersByTime(4900);
    expect(native.stop).not.toHaveBeenCalled();

    jest.advanceTimersByTime(100);
    expect(native.stop).toHaveBeenCalledTimes(1);
  });

  test('after talking, a 3 second pause ends the listening', () => {
    jest.advanceTimersByTime(4000);
    result('Comprar pão');

    jest.advanceTimersByTime(2900);
    expect(native.stop).not.toHaveBeenCalled();

    jest.advanceTimersByTime(100);
    expect(native.stop).toHaveBeenCalledTimes(1);
  });

  test('repeated results after the pause do not delay the end', () => {
    result('Comprar pão');
    jest.advanceTimersByTime(1500);
    result('Comprar pão');

    jest.advanceTimersByTime(1500);

    expect(native.stop).toHaveBeenCalledTimes(1);
  });

  test('ending the listening cancels the timer', () => {
    handlers.end?.();

    jest.advanceTimersByTime(10_000);

    expect(native.stop).not.toHaveBeenCalled();
  });
});
