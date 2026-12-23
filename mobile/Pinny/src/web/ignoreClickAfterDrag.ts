// Movimento, em pontos, a partir do qual segurar e soltar é arrastar, e não tocar.
const DRAG_DISTANCE = 8;

// No navegador, soltar o mouse depois de arrastar também conta como clique, e abriria o cartão que
// acabou de ser movido. No iPhone, o arraste já cancela o toque sozinho.
export function ignoreClickAfterDrag(): void {
  let start = { x: 0, y: 0 };

  document.addEventListener(
    'pointerdown',
    ({ clientX, clientY }) => {
      start = { x: clientX, y: clientY };
    },
    true,
  );
  document.addEventListener(
    'click',
    (event) => {
      // Clique pelo teclado (detail 0) não tem posição.
      if (event.detail === 0) return;
      const distance = Math.hypot(event.clientX - start.x, event.clientY - start.y);
      if (distance <= DRAG_DISTANCE) return;
      event.stopPropagation();
      event.preventDefault();
    },
    true,
  );
}
