import { createSignal } from '@/utils/signal';

// Aviso da folha que explica a câmera para a tela do cartão: o usuário liberou a câmera (true) e a
// foto pode ser tirada assim que a folha fechar.
export const cameraPermissionSignal = createSignal<boolean>();
