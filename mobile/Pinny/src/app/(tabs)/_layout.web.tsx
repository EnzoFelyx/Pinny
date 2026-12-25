import { router } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';

import { ptBR } from '@/i18n/pt-BR';
import { colors } from '@/theme';
import type { TabName } from '@/web/navigation/TabIcon';
import { type TabItem, WebTabBar } from '@/web/navigation/WebTabBar';

const text = ptBR.tabs;

const TABS: readonly TabItem[] = [
  { name: 'index', label: text.home },
  { name: 'templates', label: text.templates },
  { name: 'calendar', label: text.calendar },
  { name: 'settings', label: text.settings },
  { name: 'search', label: text.search },
];

const HREF = {
  index: '/',
  templates: '/templates',
  calendar: '/calendar',
  settings: '/settings',
  search: '/search',
} as const satisfies Record<TabName, string>;

// As mesmas abas do iOS. Só na web a barra é feita à mão: a nativa não existe no navegador.
export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.background },
      }}
      tabBar={({ state }) => (
        <WebTabBar
          tabs={TABS}
          current={state.routes[state.index]?.name}
          onSelect={(name) => router.navigate(HREF[name])}
        />
      )}
    >
      {TABS.map((tab) => (
        <Tabs.Screen key={tab.name} name={tab.name} />
      ))}
    </Tabs>
  );
}
