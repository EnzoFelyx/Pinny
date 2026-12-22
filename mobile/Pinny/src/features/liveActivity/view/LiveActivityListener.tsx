import { useLiveActivitySync } from '../viewmodel/useLiveActivitySync';

// Sem interface própria: mantém a Live Activity da tela bloqueada. Montado uma vez, no layout raiz.
export function LiveActivityListener() {
  useLiveActivitySync();
  return null;
}
