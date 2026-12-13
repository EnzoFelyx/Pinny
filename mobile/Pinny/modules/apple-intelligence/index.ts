import { requireOptionalNativeModule } from 'expo';

export type AppleIntelligenceAvailability =
  | 'available'
  | 'deviceNotEligible'
  | 'appleIntelligenceNotEnabled'
  | 'modelNotReady'
  | 'languageNotSupported'
  | 'unsupported';

interface AppleIntelligenceNativeModule {
  getAvailabilityAsync(): Promise<AppleIntelligenceAvailability>;
  // Os campos do cartão como texto (vazio = não dito); o app valida antes de usar.
  suggestCardAsync(instructions: string, prompt: string): Promise<Record<string, string>>;
}

const nativeModule =
  requireOptionalNativeModule<AppleIntelligenceNativeModule>('AppleIntelligence');

// Onde o módulo não existe (Android, build antigo), a IA conta como indisponível.
export function getAppleIntelligenceAvailabilityAsync(): Promise<AppleIntelligenceAvailability> {
  return nativeModule ? nativeModule.getAvailabilityAsync() : Promise.resolve('unsupported');
}

export function suggestCardAsync(instructions: string, prompt: string): Promise<unknown> {
  if (!nativeModule) return Promise.reject(new Error('Módulo AppleIntelligence ausente.'));
  return nativeModule.suggestCardAsync(instructions, prompt);
}
