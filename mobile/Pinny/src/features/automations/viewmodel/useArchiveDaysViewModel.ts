import { router } from 'expo-router';
import { useEffect, useState } from 'react';

import {
  ARCHIVE_AFTER_DAYS_MAX,
  ARCHIVE_AFTER_DAYS_MIN,
  DEFAULT_ARCHIVE_AFTER_DAYS,
} from '@/constants/limits';
import { columnRepository } from '@/features/board/model/columnRepository';
import { ptBR } from '@/i18n/pt-BR';

import { automationRepository } from '../model/automationRepository';
import { archiveDayOptions } from '../model/columnAutomation';

const text = ptBR.automations.days;
const options = archiveDayOptions().map((days) => ({ value: days, label: text.option(days) }));

// Folha "Arquivar concluídos após": a roleta muda só um rascunho; "Salvar regra" grava os dias (e
// liga a regra, se estava desligada) e fecha a folha.
export function useArchiveDaysViewModel(columnId: string) {
  const [days, setDays] = useState<number | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;
    columnRepository
      .getById(columnId)
      .then((column) => {
        if (!isActive) return;
        if (!column) {
          router.back();
          return;
        }
        setDays(column.archiveAfterDays ?? DEFAULT_ARCHIVE_AFTER_DAYS);
      })
      .catch((error: unknown) => {
        console.warn('Falha ao carregar os dias da regra.', error);
        if (isActive) setErrorText(ptBR.automations.loadError);
      });
    return () => {
      isActive = false;
    };
  }, [columnId]);

  const save = async () => {
    if (days === null) return;
    try {
      await automationRepository.setArchiveAfterDays(columnId, days);
      router.back();
    } catch (error: unknown) {
      console.warn('Falha ao salvar os dias da regra.', error);
      setErrorText(ptBR.common.saveError);
    }
  };

  return {
    title: text.title,
    description: text.description(ARCHIVE_AFTER_DAYS_MIN, ARCHIVE_AFTER_DAYS_MAX),
    pickerLabel: text.pickerLabel,
    submitLabel: text.submit,
    options,
    days,
    errorText,
    changeDays: setDays,
    save: () => void save(),
  };
}
