import '../global.css';

import { Stack, useNavigationContainerRef } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { EmptyState } from '@/components/EmptyState';
import { AutomationListener } from '@/features/automations/view/AutomationListener';
import { useDatabaseStatus } from '@/db/useDatabaseStatus';
import { SnackbarHost } from '@/features/feedback/view/SnackbarHost';
import { ShakeToUndoListener } from '@/features/history/view/ShakeToUndoListener';
import { CalendarSyncListener } from '@/features/calendarSync/view/CalendarSyncListener';
import { LiveActivityListener } from '@/features/liveActivity/view/LiveActivityListener';
import { ReminderListener } from '@/features/reminders/view/ReminderListener';
import { ptBR } from '@/i18n/pt-BR';
import { registerCurrentRouteReader } from '@/navigation/openRoute';
import { colors } from '@/theme';

// Telas abertas por cima das abas: só o botão de voltar (o título fica na própria tela).
const pushedScreenOptions = {
  headerShown: true,
  title: '',
  headerBackButtonDisplayMode: 'minimal',
  headerTintColor: colors.primary,
  headerShadowVisible: false,
  headerStyle: { backgroundColor: colors.background },
} as const;

// Folhas nativas do iOS: altura pelo conteúdo, puxador e arraste para fechar do sistema.
const sheetScreenOptions = {
  presentation: 'formSheet',
  sheetAllowedDetents: 'fitToContents',
  sheetGrabberVisible: true,
  contentStyle: { backgroundColor: colors.surface },
} as const;

// Folha com lista longa (SheetLayout com footer): começa em 40% e a tela mede o conteúdo e troca
// as paradas para [altura do conteúdo (40% a 60%), tela toda] (useSheetFitDetent).
const SCROLLABLE_SHEET_DETENTS: number[] = [0.4, 1];
const scrollableSheetScreenOptions = {
  ...sheetScreenOptions,
  sheetAllowedDetents: SCROLLABLE_SHEET_DETENTS,
};

// Janela do primeiro acesso: fundo transparente (a própria tela escurece a Início) e sem arrastar
// para fechar.
const firstAccessScreenOptions = {
  presentation: 'transparentModal',
  animation: 'fade',
  gestureEnabled: false,
} as const;

export default function RootLayout() {
  const databaseStatus = useDatabaseStatus();
  // A trava de navegação (openRoute) lê daqui a rota que está na frente.
  const navigationRef = useNavigationContainerRef();
  useEffect(() => {
    registerCurrentRouteReader(() =>
      navigationRef.isReady() ? navigationRef.getCurrentRoute() : undefined,
    );
  }, [navigationRef]);

  return (
    <GestureHandlerRootView style={styles.root}>
      {databaseStatus === 'ready' ? (
        <>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" />
            {/* O quadro desenha o próprio topo (voltar, título e menu na mesma linha). */}
            <Stack.Screen name="board/[boardId]/index" />
            {/* Arquivados: mesmo topo desenhado pela tela (como o quadro). */}
            <Stack.Screen name="board/[boardId]/archived" />
            {/* Quadro de uma pasta arquivada, só para ver: mesmo topo desenhado pela tela. */}
            <Stack.Screen name="board/[boardId]/preview" />
            <Stack.Screen name="board/[boardId]/move" options={scrollableSheetScreenOptions} />
            <Stack.Screen
              name="board/[boardId]/move-cards"
              options={scrollableSheetScreenOptions}
            />
            <Stack.Screen name="dev/gallery" options={pushedScreenOptions} />
            {/* A pasta também desenha o próprio topo (como o quadro). */}
            <Stack.Screen name="folder/[folderId]/index" />
            {/* Pastas arquivadas: topo desenhado pela tela (como a pasta). */}
            <Stack.Screen name="folders/archived" />
            <Stack.Screen name="folder/new" options={sheetScreenOptions} />
            <Stack.Screen name="folder/[folderId]/rename" options={sheetScreenOptions} />
            <Stack.Screen name="folder/[folderId]/new-board" options={sheetScreenOptions} />
            <Stack.Screen name="card/new" options={sheetScreenOptions} />
            <Stack.Screen name="card/voice" />
            {/* Tela do cartão: topo próprio (ScreenHeader), como o quadro e a pasta. */}
            <Stack.Screen name="card/[cardId]/index" />
            <Stack.Screen name="card/[cardId]/move" options={sheetScreenOptions} />
            <Stack.Screen name="card/[cardId]/labels" options={scrollableSheetScreenOptions} />
            <Stack.Screen name="card/[cardId]/new-label" options={sheetScreenOptions} />
            <Stack.Screen name="card/[cardId]/due-date" options={sheetScreenOptions} />
            <Stack.Screen name="card/[cardId]/camera-permission" options={sheetScreenOptions} />
            <Stack.Screen name="card/[cardId]/archived" options={scrollableSheetScreenOptions} />
            {/* Foto anexada: topo próprio (ScreenHeader), como a tela do cartão. */}
            <Stack.Screen name="card/[cardId]/photo/[attachmentId]" />
            <Stack.Screen name="column/new" options={sheetScreenOptions} />
            {/* Automações da coluna: topo próprio (ScreenHeader); os dias são uma folha. */}
            <Stack.Screen name="column/[columnId]/automations" />
            <Stack.Screen name="column/[columnId]/archive-days" options={sheetScreenOptions} />
            {/* Modelos: a prévia desenha o próprio topo; criar, salvar e renomear são folhas. */}
            <Stack.Screen name="templates/[templateId]/index" />
            <Stack.Screen name="templates/[templateId]/new-board" options={sheetScreenOptions} />
            <Stack.Screen name="templates/[templateId]/rename" options={sheetScreenOptions} />
            <Stack.Screen name="board/[boardId]/save-template" options={sheetScreenOptions} />
            {/* Explicação antes do pedido de notificações do iOS. */}
            <Stack.Screen name="permissions/notifications" options={sheetScreenOptions} />
            <Stack.Screen name="permissions/microphone" options={sheetScreenOptions} />
            {/* Explicação antes do pedido de calendário do iOS (sincronização da Agenda). */}
            <Stack.Screen name="permissions/calendar" options={sheetScreenOptions} />
            {/* Escolha dos calendários do iPhone que aparecem na Agenda. */}
            <Stack.Screen name="agenda/calendars" options={scrollableSheetScreenOptions} />
            {/* Subtelas de Ajustes: topo próprio (PageHeader). Apagar dados é uma folha. */}
            <Stack.Screen name="settings/notifications" />
            <Stack.Screen name="settings/about" />
            <Stack.Screen name="settings/privacy" />
            <Stack.Screen name="settings/terms" />
            <Stack.Screen name="settings/licenses" />
            <Stack.Screen name="settings/export" />
            <Stack.Screen name="settings/erase" options={sheetScreenOptions} />
            {/* Sem voltar pelo gesto: a tela de sucesso só sai por "Voltar ao Início". */}
            <Stack.Screen name="settings/erase-done" options={{ gestureEnabled: false }} />
            {/* Primeiro acesso: janela sobre a Início, sem fechar por gesto. */}
            <Stack.Screen name="first-access" options={firstAccessScreenOptions} />
          </Stack>
          {/* Chacoalhar para desfazer e o snackbar global valem para todas as telas. */}
          <ShakeToUndoListener />
          <ReminderListener />
          <CalendarSyncListener />
          <LiveActivityListener />
          <AutomationListener />
          <SnackbarHost />
        </>
      ) : null}
      {databaseStatus === 'error' ? (
        <View className="flex-1 justify-center bg-background px-6">
          <EmptyState message={ptBR.common.databaseError} />
        </View>
      ) : null}
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
