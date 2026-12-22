import { File, Paths } from 'expo-file-system';
import { Share } from 'react-native';

// Arquivos do aparelho, atrás de interfaces para os testes (REGRAS.md, regra 1).

// Entrega o JSON da exportação pela folha de compartilhar do iPhone (Arquivos, AirDrop, Mail...).
// O arquivo só passa pela pasta temporária do app; nada é enviado pelo Pinny.
export interface ExportShareService {
  // false = a pessoa fechou a folha sem compartilhar.
  shareJson(fileName: string, content: string): Promise<boolean>;
}

export const exportShareService: ExportShareService = {
  async shareJson(fileName, content) {
    const file = new File(Paths.cache, fileName);
    file.create({ overwrite: true });
    try {
      await file.write(content);
      const result = await Share.share({ url: file.uri });
      return result.action !== Share.dismissedAction;
    } finally {
      // O arquivo tem todos os dados da pessoa: não fica na pasta temporária depois de compartilhar.
      if (file.exists) file.delete();
    }
  },
};

// Apaga as fotos e miniaturas guardadas na pasta do app (caminhos relativos, como no banco).
export interface PhotoFileEraser {
  deleteAll(paths: readonly string[]): Promise<void>;
}

export const photoFileEraser: PhotoFileEraser = {
  async deleteAll(paths) {
    for (const path of paths) {
      const file = new File(Paths.document, path);
      if (file.exists) file.delete();
    }
  },
};
