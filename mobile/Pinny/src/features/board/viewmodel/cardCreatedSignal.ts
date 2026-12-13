import type { Card } from '@/features/card/model/card.schema';
import { createSignal } from '@/utils/signal';

// Aviso da folha "Novo cartão" (e da tela de voz) para o quadro: o cartão foi criado. O quadro
// confere se o filtro ou a busca o esconderiam e avisa (senão pareceria que nada aconteceu).
export const cardCreatedSignal = createSignal<Card>();
