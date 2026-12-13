import {
  getAppleIntelligenceAvailabilityAsync,
  suggestCardAsync,
} from '@/modules/apple-intelligence';
import { VOICE_AI_TIMEOUT_MS } from '@/constants/limits';

import type { CardInterpreter } from './cardDraft';
import { buildCardPrompt, CARD_INSTRUCTIONS } from './aiPrompt';
import { aiSuggestionSchema, toCardDraft } from './aiSuggestion';
import { ruleInterpreter } from './ruleInterpreter';

// Quem monta o cartão falado (decisão do autor, 2026-12-08): a IA da Apple no aparelho quando o
// iPhone tem Apple Intelligence; sem ela, com erro, demora ou resposta fora do formato, as regras.
// O usuário sempre confere na prévia antes de salvar.

export interface AiEngine {
  isAvailable(): Promise<boolean>;
  suggest(instructions: string, prompt: string): Promise<unknown>;
}

export const appleIntelligenceEngine: AiEngine = {
  isAvailable: async () => (await getAppleIntelligenceAvailabilityAsync()) === 'available',
  suggest: suggestCardAsync,
};

function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('A IA demorou demais.')), timeoutMs);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

export function createAiInterpreter(
  engine: AiEngine,
  fallback: CardInterpreter = ruleInterpreter,
  timeoutMs: number = VOICE_AI_TIMEOUT_MS,
): CardInterpreter {
  return {
    async interpret(text, context) {
      try {
        if (await engine.isAvailable()) {
          const prompt = buildCardPrompt(text.trim(), context);
          const raw = await withTimeout(engine.suggest(CARD_INSTRUCTIONS, prompt), timeoutMs);
          return toCardDraft(aiSuggestionSchema.parse(raw), text, context);
        }
      } catch (error: unknown) {
        console.warn('A IA não montou o cartão; usando as regras.', error);
      }
      return fallback.interpret(text, context);
    },
  };
}

export const cardInterpreter = createAiInterpreter(appleIntelligenceEngine);
