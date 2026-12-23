const OPEN_LAYER = '[role="dialog"], [aria-modal="true"]';

// Dentro do portfólio, o Esc fecha a janela da demonstração. Com uma folha, menu ou alerta aberto,
// ele fecha só isso: a tecla marcada aqui é ignorada pela página de fora.
export function keepEscapeInApp(): void {
  window.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Escape' && document.querySelector(OPEN_LAYER)) event.preventDefault();
    },
    true,
  );
}
