import { useCallback, useState } from 'react';

import { APP_VERSION } from '@/constants/appInfo';
import { useGoBack } from '@/hooks/useGoBack';
import { ptBR } from '@/i18n/pt-BR';

import { buildExportFile, exportFileName, serializeExport } from '../model/dataExport';
import { dataRepository } from '../model/dataRepository';
import { exportShareService } from '../model/fileServices';

const text = ptBR.settings.export;

// Exportar dados (JSON, portabilidade da LGPD): monta o arquivo com tudo do banco e abre a folha de
// compartilhar do iPhone.
export function useExportViewModel() {
  const [isExporting, setIsExporting] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const exportData = useCallback(async () => {
    setIsExporting(true);
    setErrorText(null);
    try {
      const now = new Date();
      const file = buildExportFile(await dataRepository.readAll(), {
        appName: ptBR.appName,
        appVersion: APP_VERSION,
        now,
      });
      await exportShareService.shareJson(exportFileName(now), serializeExport(file));
    } catch (error: unknown) {
      console.warn('Falha ao exportar os dados.', error);
      setErrorText(text.errorText);
    } finally {
      setIsExporting(false);
    }
  }, []);

  return {
    title: text.title,
    panelTitle: text.panelTitle,
    panelMessage: text.panelMessage,
    actionLabel: isExporting ? text.exporting : text.action,
    isExporting,
    errorText,
    exportData,
    goBack: useGoBack(),
  };
}
