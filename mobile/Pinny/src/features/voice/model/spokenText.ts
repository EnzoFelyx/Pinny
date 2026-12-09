// Ferramentas para ler uma frase falada em português: a frase "plana" (minúsculas e sem acento,
// com o mesmo tamanho da original, para os trechos achados poderem ser tirados do texto falado) e
// os números ditos por extenso.

const COMBINING_MARKS = /[̀-ͯ]/g;

// Trecho achado na frase: [início, fim) nos índices da frase original.
export type TextRange = readonly [number, number];

// Cada letra vira a letra base minúscula, uma por uma: "Às 14h" → "as 14h", com o mesmo tamanho.
export function toPlain(text: string): string {
  return Array.from(text, (char) => {
    const base = char.normalize('NFD').replace(COMBINING_MARKS, '').toLowerCase();
    return base.length === 1 ? base : char;
  }).join('');
}

const NUMBER_WORDS: Readonly<Record<string, number>> = {
  um: 1,
  uma: 1,
  dois: 2,
  duas: 2,
  tres: 3,
  quatro: 4,
  cinco: 5,
  seis: 6,
  sete: 7,
  oito: 8,
  nove: 9,
  dez: 10,
  onze: 11,
  doze: 12,
};

// Alternativas de regex para os números de 1 a 12 por extenso.
export const NUMBER_WORD_PATTERN = Object.keys(NUMBER_WORDS).join('|');

// "14" → 14, "dez" → 10; null se não for número.
export function readNumber(word: string): number | null {
  const digits = Number.parseInt(word, 10);
  if (!Number.isNaN(digits)) return digits;
  return NUMBER_WORDS[word] ?? null;
}

// Tira os trechos achados da frase original e arruma os espaços e a pontuação que sobram.
export function removeRanges(text: string, ranges: readonly TextRange[]): string {
  const sorted = [...ranges].sort((a, b) => a[0] - b[0]);
  let result = '';
  let cursor = 0;
  for (const [start, end] of sorted) {
    if (start < cursor) continue;
    result += `${text.slice(cursor, start)} `;
    cursor = end;
  }
  result += text.slice(cursor);
  return result
    .replace(/\s+([,.!?;:])/g, '$1')
    .replace(/([,;:])(\s*[,;:.!?])+/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}
