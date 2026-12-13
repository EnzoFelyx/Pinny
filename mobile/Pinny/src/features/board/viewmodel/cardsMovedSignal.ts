import { createSignal } from '@/utils/signal';

// Aviso da folha "Mover cartões" para o quadro: os cartões selecionados foram movidos e o modo de
// seleção pode fechar.
export const cardsMovedSignal = createSignal();
