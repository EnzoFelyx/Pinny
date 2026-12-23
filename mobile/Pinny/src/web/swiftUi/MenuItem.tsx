import { Check, type LucideIcon } from 'lucide-react-native';
import { Pressable, Text } from 'react-native';

import { colors } from '@/theme';

import { useCloseMenu } from './MenuPopover';

const ICON_SIZE = 18;

interface MenuItemProps {
  label: string;
  icon?: LucideIcon;
  isDestructive?: boolean;
  // Opção de uma escolha: a marcada mostra o check. Sem ela, é uma ação.
  isChecked?: boolean;
  onPress?: () => void;
}

// Linha dos menus da web: ação (com ícone) ou opção de uma escolha (com check).
export function MenuItem({ label, icon, isDestructive, isChecked, onPress }: MenuItemProps) {
  const close = useCloseMenu();
  const Icon = isChecked ? Check : icon;
  const isOption = isChecked !== undefined;

  return (
    <Pressable
      accessibilityRole={isOption ? 'menuitemradio' : 'menuitem'}
      aria-checked={isOption ? isChecked : undefined}
      onPress={() => {
        close();
        onPress?.();
      }}
      className="min-h-11 flex-row items-center justify-between gap-3 px-4 py-2 hover:bg-secondary active:bg-secondary"
    >
      <Text className={`flex-1 text-body ${isDestructive ? 'text-alert' : 'text-text-primary'}`}>
        {label}
      </Text>
      {Icon ? (
        <Icon
          size={ICON_SIZE}
          color={isDestructive ? colors.alert : isOption ? colors.primary : colors.textSecondary}
        />
      ) : null}
    </Pressable>
  );
}
