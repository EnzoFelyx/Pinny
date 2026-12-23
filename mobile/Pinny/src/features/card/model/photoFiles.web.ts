import samplePhoto from '@/assets/images/samples/desk-references.jpg';
import { SAMPLE_PHOTO_PATH } from '@/web/demo/samplePhoto';

// Na web, a foto escolhida pela pessoa fica no próprio banco (data URL), sem arquivos à parte.
export function photoUri(path: string): string {
  if (path !== SAMPLE_PHOTO_PATH) return path;
  // Na web, o Metro entrega a imagem como { uri }.
  return typeof samplePhoto === 'object' && 'uri' in samplePhoto ? (samplePhoto.uri ?? '') : '';
}
