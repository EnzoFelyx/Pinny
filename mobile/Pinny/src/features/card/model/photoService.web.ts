import { PHOTO_JPEG_QUALITY, PHOTO_MAX_EDGE, PHOTO_THUMBNAIL_WIDTH } from '@/constants/limits';

import { photoUri } from './photoFiles';
import type { CameraAccess, PhotoService, SavedPhoto } from './photoService';

export type { CameraAccess, PhotoService, SavedPhoto };

const JPEG_TYPE = 'image/jpeg';
// Cada 4 letras do base64 guardam 3 bytes.
const BYTES_PER_BASE64_CHAR = 3 / 4;

// Seletor de arquivos do navegador. null = a pessoa cancelou.
function chooseImages({ fromCamera }: { fromCamera: boolean }): Promise<File[] | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = !fromCamera;
    // No celular, abre direto a câmera; no computador, o navegador ignora.
    if (fromCamera) input.setAttribute('capture', 'environment');
    input.addEventListener('change', () => resolve([...(input.files ?? [])]));
    input.addEventListener('cancel', () => resolve(null));
    input.click();
  });
}

// Redesenha a imagem menor, em JPEG: como no app, os metadados (EXIF, localização) não vão junto.
function redraw(image: ImageBitmap, scale: number): string {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('O navegador não conseguiu desenhar a foto.');
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL(JPEG_TYPE, PHOTO_JPEG_QUALITY);
}

async function savePhoto(file: File): Promise<SavedPhoto> {
  const image = await createImageBitmap(file);
  try {
    return {
      path: redraw(image, Math.min(1, PHOTO_MAX_EDGE / Math.max(image.width, image.height))),
      thumbnailPath: redraw(image, Math.min(1, PHOTO_THUMBNAIL_WIDTH / image.width)),
    };
  } finally {
    image.close();
  }
}

// Fotos na web: o seletor de arquivos do navegador no lugar da câmera e da galeria do iOS.
export const photoService: PhotoService = {
  cameraAccess: () => Promise.resolve('granted'),
  requestCameraAccess: () => Promise.resolve(true),

  async takePhoto() {
    const [file] = (await chooseImages({ fromCamera: true })) ?? [];
    return file ? savePhoto(file) : null;
  },

  async pickPhotos() {
    const files = await chooseImages({ fromCamera: false });
    return files && Promise.all(files.map(savePhoto));
  },

  uriOf: photoUri,

  sizeOf(path) {
    const [, base64] = path.split(',');
    return base64 ? Math.round(base64.length * BYTES_PER_BASE64_CHAR) : null;
  },

  openSettings: () => Promise.resolve(),
};
