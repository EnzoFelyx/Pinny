import { router } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

import { columnRepository } from '@/features/board/model/columnRepository';
import { useCreateCard } from '@/features/card/viewmodel/useCreateCard';
import { ptBR } from '@/i18n/pt-BR';
import { openRoute } from '@/navigation/openRoute';
import { createSignal } from '@/utils/signal';

import { cardInterpreter } from '../model/aiInterpreter';
import type { CardDraft, DraftColumn } from '../model/cardDraft';
import { type SpeechError, speechService } from '../model/speechService';
import { microphonePermissionSignal } from './microphonePermissionSignal';
import { toVoicePreview } from './voicePreview';
import {
  formatElapsed,
  microphoneState,
  type VoicePhase,
  voiceBlocked,
  voiceStatusHint,
  voiceStatusText,
} from './voiceStatus';

const text = ptBR.voice;

// Erros que viram um bloco na tela (microfone negado, voz indisponível) em vez de um aviso.
const BLOCKING_PHASE: Readonly<Partial<Record<SpeechError, VoicePhase>>> = {
  'not-allowed': 'denied',
  unavailable: 'unavailable',
};

const ERROR_NOTICE: Readonly<Record<Exclude<SpeechError, 'not-allowed' | 'unavailable'>, string>> =
  {
    'no-speech': text.noSpeech,
    interrupted: text.interrupted,
    other: text.error,
  };

async function loadColumns(columnId: string): Promise<DraftColumn[]> {
  const column = await columnRepository.getById(columnId);
  if (!column) return [];
  const columns = await columnRepository.listByBoard(column.boardId);
  return columns.map(({ id, title }) => ({ id, title }));
}

// Tela de voz (etapa 10, Figma "Voz · Agendamento com IA"): o iPhone transforma a fala em texto
// no aparelho, ao vivo; ao terminar, a frase vira a prévia do cartão. Nada é salvo sem o
// "Confirmar" (CLAUDE.md, seção 5.7). Na primeira vez, a folha que explica o microfone abre antes
// do pedido do iOS. Sair da tela cancela a escuta; o áudio nunca é gravado.
export function useVoiceViewModel(columnId: string) {
  const [phase, setPhase] = useState<VoicePhase>('checking');
  const [transcript, setTranscript] = useState('');
  const [draft, setDraft] = useState<CardDraft | null>(null);
  const [columns, setColumns] = useState<DraftColumn[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [elapsedText, setElapsedText] = useState<string | null>(null);
  // A onda sonora assina o volume direto, sem redesenhar a tela a cada 100 ms.
  const [volume] = useState(() => createSignal<number>());
  const transcriptRef = useRef('');
  const startedAtRef = useRef(0);
  const failedRef = useRef(false);
  const createCard = useCreateCard();

  const begin = useCallback(() => {
    transcriptRef.current = '';
    failedRef.current = false;
    setTranscript('');
    setDraft(null);
    setNotice(null);
    setElapsedText(null);
    startedAtRef.current = Date.now();
    setPhase('listening');
    speechService.start();
  }, []);

  // Pede o microfone (a folha de explicação na primeira vez) e começa a ouvir.
  const listenWithAccess = useCallback(async () => {
    const access = await speechService.getAccess();
    if (access === 'granted') begin();
    else if (access === 'denied') setPhase('denied');
    else openRoute('/permissions/microphone');
  }, [begin]);

  const interpret = useCallback(
    async (spoken: string, draftColumns: readonly DraftColumn[]) => {
      setPhase('thinking');
      try {
        const result = await cardInterpreter.interpret(spoken, {
          now: new Date(),
          columns: draftColumns,
          columnId,
        });
        setDraft(result);
        setPhase('preview');
      } catch (error: unknown) {
        console.warn('Falha ao interpretar a fala.', error);
        setNotice(text.error);
        setPhase('ready');
      }
    },
    [columnId],
  );

  const columnsRef = useRef<DraftColumn[]>([]);
  useEffect(() => {
    let isActive = true;
    Promise.all([speechService.isAvailable(), loadColumns(columnId)])
      .then(([isAvailable, found]) => {
        if (!isActive) return;
        columnsRef.current = found;
        setColumns(found);
        if (!isAvailable) setPhase('unavailable');
        else {
          setPhase('ready');
          void listenWithAccess();
        }
      })
      .catch((error: unknown) => {
        console.warn('Falha ao preparar a voz.', error);
        if (isActive) setPhase('unavailable');
      });
    return () => {
      isActive = false;
    };
  }, [columnId, listenWithAccess]);

  useEffect(
    () =>
      microphonePermissionSignal.subscribe((isGranted) => {
        if (isGranted) begin();
        else setPhase('denied');
      }),
    [begin],
  );

  useEffect(() => {
    const stopListening = speechService.listen({
      onStart: () => setPhase('listening'),
      onResult: (spoken) => {
        transcriptRef.current = spoken;
        setTranscript(spoken);
      },
      onVolume: (level) => volume.emit(level),
      onError: (error) => {
        failedRef.current = true;
        const blockingPhase = BLOCKING_PHASE[error];
        if (blockingPhase) setPhase(blockingPhase);
        else if (error !== 'not-allowed' && error !== 'unavailable') setNotice(ERROR_NOTICE[error]);
      },
      onEnd: () => {
        volume.emit(0);
        setElapsedText(formatElapsed(Date.now() - startedAtRef.current));
        const spoken = transcriptRef.current.trim();
        if (spoken) void interpret(spoken, columnsRef.current);
        else {
          if (!failedRef.current) setNotice(text.noSpeech);
          setPhase((current) =>
            current === 'denied' || current === 'unavailable' ? current : 'ready',
          );
        }
      },
    });
    return () => {
      stopListening();
      speechService.abort();
    };
  }, [interpret, volume]);

  const toggleListening = useCallback(() => {
    if (phase === 'listening') speechService.stop();
    else void listenWithAccess();
  }, [phase, listenWithAccess]);

  const confirm = async () => {
    if (!draft) return;
    try {
      await createCard(draft);
    } catch (error: unknown) {
      console.warn('Falha ao criar o cartão.', error);
      setNotice(ptBR.common.saveError);
    }
  };

  // "Editar": a folha "Novo cartão" já preenchida com o que foi dito.
  const edit = useCallback(() => {
    if (!draft) return;
    router.back();
    openRoute({
      pathname: '/card/new',
      params: {
        columnId: draft.columnId,
        title: draft.title,
        ...(draft.description ? { description: draft.description } : {}),
        ...(draft.dueAt ? { dueAt: draft.dueAt } : {}),
        ...(draft.priority ? { priority: draft.priority } : {}),
      },
    });
  }, [draft]);

  const writeInstead = useCallback(() => {
    router.back();
    openRoute({ pathname: '/card/new', params: { columnId } });
  }, [columnId]);

  return {
    phase,
    transcript,
    preview: draft ? toVoicePreview(draft, columns, new Date()) : null,
    notice,
    statusText: voiceStatusText(phase, elapsedText),
    statusHint: voiceStatusHint(phase),
    microphone: microphoneState(phase),
    showsWave: phase === 'ready' || phase === 'listening',
    blocked: voiceBlocked(phase),
    isListening: phase === 'listening',
    canUseMicrophone: phase !== 'checking' && phase !== 'unavailable' && phase !== 'denied',
    subscribeVolume: volume.subscribe,
    toggleListening,
    goBack: router.back,
    confirm,
    edit,
    writeInstead,
    openSettings: useCallback(() => {
      speechService.openSettings().catch((error: unknown) => {
        console.warn('Falha ao abrir os Ajustes.', error);
      });
    }, []),
  };
}
