import { createSignal } from '@/utils/signal';

// Aviso da folha que explica o microfone para a tela de voz: o usuário respondeu ao pedido do iOS
// (true = liberou) e a tela pode começar a ouvir.
export const microphonePermissionSignal = createSignal<boolean>();
