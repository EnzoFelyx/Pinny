import { Pressable, View } from 'react-native';

import { TabIcon, type TabName } from './TabIcon';

export interface TabItem {
  name: TabName;
  label: string;
}

interface WebTabBarProps {
  tabs: readonly TabItem[];
  current: string | undefined;
  onSelect: (name: TabName) => void;
}

// Barra de abas da web: uma pílula clara com os ícones, no lugar da barra de vidro do iOS.
export function WebTabBar({ tabs, current, onSelect }: WebTabBarProps) {
  return (
    <View className="items-center bg-background px-6 pb-1 pt-2">
      <View
        accessibilityRole="tablist"
        className="w-full max-w-[400px] flex-row rounded-full border border-border bg-surface p-1 shadow-card"
      >
        {tabs.map(({ name, label }) => {
          const isFocused = name === current;
          return (
            <Pressable
              key={name}
              accessibilityRole="tab"
              accessibilityLabel={label}
              aria-selected={isFocused}
              onPress={() => onSelect(name)}
              className={`h-12 flex-1 items-center justify-center rounded-full ${
                isFocused ? 'bg-secondary' : 'active:opacity-60'
              }`}
            >
              <TabIcon name={name} isFocused={isFocused} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
