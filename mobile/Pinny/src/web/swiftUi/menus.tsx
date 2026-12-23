import { type ComponentRef, type ReactElement, type ReactNode, useRef, useState } from 'react';
import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';

import { colors } from '@/theme';

import { MenuItem } from './MenuItem';
import { type MenuAnchor, MenuPopover } from './MenuPopover';
import { findModifier, type WebModifier } from './modifiers';
import { SYMBOLS } from './symbols';

interface ImageProps {
  systemName: string;
  size: number;
  color?: string;
  modifiers?: readonly WebModifier[];
}

// Ícone do botão que abre o menu ("…" ou "⋮").
export function Image({ systemName, size, color, modifiers }: ImageProps) {
  const Icon = SYMBOLS[systemName];
  const frame = findModifier(modifiers, 'frame');
  const rotation = findModifier(modifiers, 'rotation')?.degrees ?? 0;
  const layout: ViewStyle = {
    width: frame?.width,
    height: frame?.height,
    transform: [{ rotate: `${rotation}deg` }],
  };
  const surfaceClass = findModifier(modifiers, 'surface')
    ? 'rounded-full border border-border bg-surface'
    : '';

  return (
    <View style={layout} className={`items-center justify-center ${surfaceClass}`}>
      {Icon ? <Icon size={size} color={color ?? colors.textPrimary} /> : null}
    </View>
  );
}

// Área invisível que recebe o toque (MenuPickerField).
export function Rectangle(_props: { modifiers?: readonly WebModifier[] }) {
  return <View style={StyleSheet.absoluteFill} />;
}

interface ButtonProps {
  label: string;
  systemImage?: string;
  role?: 'destructive' | 'cancel' | 'default';
  onPress?: () => void;
}

export function Button({ label, systemImage, role, onPress }: ButtonProps) {
  return (
    <MenuItem
      label={label}
      icon={systemImage ? SYMBOLS[systemImage] : undefined}
      isDestructive={role === 'destructive'}
      onPress={onPress}
    />
  );
}

export function Divider() {
  return <View className="my-1.5 h-px bg-border" />;
}

interface MenuProps {
  label: ReactElement<{ modifiers?: readonly WebModifier[] }>;
  children: ReactNode;
}

// Botão que abre o menu suspenso. O nome para o leitor de tela vem do rótulo, como no SwiftUI.
export function Menu({ label, children }: MenuProps) {
  const [anchor, setAnchor] = useState<MenuAnchor | null>(null);
  const trigger = useRef<ComponentRef<typeof View>>(null);
  const name = findModifier(label.props.modifiers, 'accessibilityLabel')?.label;
  const open = () =>
    trigger.current?.measureInWindow((x, y, width, height) => setAnchor({ x, y, width, height }));

  return (
    <>
      <Pressable
        ref={trigger}
        accessibilityRole="button"
        accessibilityLabel={name}
        aria-haspopup="menu"
        aria-expanded={anchor !== null}
        onPress={open}
        className="h-full w-full items-center justify-center active:opacity-40"
      >
        {label}
      </Pressable>
      {anchor ? (
        <MenuPopover anchor={anchor} onClose={() => setAnchor(null)}>
          {children}
        </MenuPopover>
      ) : null}
    </>
  );
}
