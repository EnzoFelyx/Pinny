import { useAutomationSync } from '../viewmodel/useAutomationSync';

// Sem interface própria: roda as automações que dependem do tempo (arquivar os concluídos).
// Montado uma vez, no layout raiz.
export function AutomationListener() {
  useAutomationSync();
  return null;
}
