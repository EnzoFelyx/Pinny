import { createSignal } from './signal';

describe('createSignal', () => {
  test('delivers the value to every listener until it unsubscribes', () => {
    const signal = createSignal<number>();
    const first = jest.fn();
    const second = jest.fn();
    const unsubscribeFirst = signal.subscribe(first);
    signal.subscribe(second);

    signal.emit(1);
    unsubscribeFirst();
    signal.emit(2);

    expect(first.mock.calls).toEqual([[1]]);
    expect(second.mock.calls).toEqual([[1], [2]]);
  });
});
