import type { ExportShareService, PhotoFileEraser } from './fileServices';

export type { ExportShareService, PhotoFileEraser };

const JSON_TYPE = 'application/json';

// Na web, a exportação baixa o arquivo pelo navegador.
export const exportShareService: ExportShareService = {
  shareJson(fileName, content) {
    const url = URL.createObjectURL(new Blob([content], { type: JSON_TYPE }));
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
    return Promise.resolve(true);
  },
};

// As fotos ficam no próprio banco: apagar o banco já apaga tudo.
export const photoFileEraser: PhotoFileEraser = {
  deleteAll: () => Promise.resolve(),
};
