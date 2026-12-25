import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TabIcon, type TabName } from './TabIcon';

const MIN_BOTTOM = 4;
// Como no iPhone, a barra entra um pouco na área segura.
const SAFE_AREA_OVERLAP = 13;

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
  const insets = useSafeAreaInsets();
  const paddingBottom = Math.max(insets.bottom - SAFE_AREA_OVERLAP, MIN_BOTTOM);

  return (
    <View className="items-center bg-background px-6 pt-2" style={{ paddingBottom }}>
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
