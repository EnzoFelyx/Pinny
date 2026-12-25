import type { ReactNode } from 'react';
import { Platform, ScrollView, StyleSheet } from 'react-native';
import { type Edge, SafeAreaView } from 'react-native-safe-area-context';

import { PageHeader } from '@/components/PageHeader';
import { colors } from '@/theme';

// Na web, a área segura do topo fica dentro do conteúdo, que rola por baixo da barra de status.
const SAFE_EDGES: Edge[] = Platform.OS === 'web' ? [] : ['top'];

interface SettingsPageProps {
  title: string;
  subtitle?: string;
  // Sem onBack, é a aba Ajustes (sem botão de voltar; o topo é ajustado pelo sistema).
  onBack?: () => void;
  children: ReactNode;
}

// Página das telas de Ajustes (Figma "Pinny · 07 · Ajustes"): fundo `background`, 24 de margem
// lateral, topo com título e subtítulo e o conteúdo rolando embaixo.
export function SettingsPage({ title, subtitle, onBack, children }: SettingsPageProps) {
  const content = (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      className="flex-1 bg-background"
      contentContainerClassName="gap-6 px-6 pb-12 pt-4"
    >
      <PageHeader title={title} subtitle={subtitle} onBack={onBack} />
      {children}
    </ScrollView>
  );

  if (!onBack) return content;
  // SafeAreaView não aceita className (REGRAS.md, regra 5).
  return (
    <SafeAreaView edges={SAFE_EDGES} style={styles.screen}>
      {content}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
});
