import { ChevronsUpDown } from 'lucide-react-native';
import {
  type ComponentRef,
  Children,
  isValidElement,
  type ReactNode,
  useRef,
  useState,
} from 'react';
import { Pressable, ScrollView, Text as NativeText, View } from 'react-native';

import { colors } from '@/theme';

import { MenuItem } from './MenuItem';
import { type MenuAnchor, MenuPopover, useIsInsideMenu } from './MenuPopover';
import { findModifier, type PickerStyle, type TagValue, type WebModifier } from './modifiers';

const CHEVRON_SIZE = 14;
const WHEEL_ROW_HEIGHT = 44;

interface TextProps {
  children: ReactNode;
  modifiers?: readonly WebModifier[];
}

// Opção de um Picker: o valor vem do modificador tag().
export function Text({ children }: TextProps) {
  return <NativeText className="text-body text-text-primary">{children}</NativeText>;
}

interface PickerOption<Value extends TagValue> {
  value: Value;
  label: string;
}

function optionsOf<Value extends TagValue>(children: ReactNode): PickerOption<Value>[] {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement<TextProps>(child)) return [];
    const value = findModifier(child.props.modifiers, 'tag')?.value;
    // O tag() recebe os mesmos valores do selection: quem usa o Picker garante o tipo.
    return value === undefined
      ? []
      : [{ value: value as Value, label: String(child.props.children) }];
  });
}

interface PickerProps<Value extends TagValue> {
  label?: string;
  selection: Value;
  onSelectionChange: (value: Value) => void;
  modifiers?: readonly WebModifier[];
  children: ReactNode;
}

interface PickerViewProps<Value extends TagValue> {
  name: string;
  options: readonly PickerOption<Value>[];
  selection: Value;
  onSelect: (value: Value) => void;
}

function Segments<Value extends TagValue>({
  name,
  options,
  selection,
  onSelect,
}: PickerViewProps<Value>) {
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={name}
      className="flex-row rounded-full bg-column-background p-[3px]"
    >
      {options.map(({ value, label }) => {
        const isSelected = value === selection;
        return (
          <Pressable
            key={value}
            accessibilityRole="radio"
            aria-checked={isSelected}
            onPress={() => onSelect(value)}
            className={`min-h-9 flex-1 items-center justify-center rounded-full px-3 ${
              isSelected ? 'bg-surface shadow-card' : 'active:opacity-60'
            }`}
          >
            <NativeText className="text-label text-text-primary">{label}</NativeText>
          </Pressable>
        );
      })}
    </View>
  );
}

function MenuOptions<Value extends TagValue>({
  name,
  options,
  selection,
  onSelect,
}: PickerViewProps<Value>) {
  return (
    <View accessibilityRole="none">
      {name ? (
        <NativeText className="px-4 pb-1 pt-2 text-caption text-text-secondary">{name}</NativeText>
      ) : null}
      {options.map(({ value, label }) => (
        <MenuItem
          key={value}
          label={label}
          isChecked={value === selection}
          onPress={() => onSelect(value)}
        />
      ))}
    </View>
  );
}

// Fora de um menu, a opção em uso vira o botão que abre a lista.
function MenuButton<Value extends TagValue>(props: PickerViewProps<Value>) {
  const [anchor, setAnchor] = useState<MenuAnchor | null>(null);
  const trigger = useRef<ComponentRef<typeof View>>(null);
  const selected = props.options.find(({ value }) => value === props.selection)?.label ?? '';

  return (
    <>
      <Pressable
        ref={trigger}
        accessibilityRole="button"
        accessibilityLabel={`${props.name}, ${selected}`}
        aria-haspopup="menu"
        onPress={() =>
          trigger.current?.measureInWindow((x, y, width, height) =>
            setAnchor({ x, y, width, height }),
          )
        }
        className="min-h-11 flex-row items-center gap-1.5 active:opacity-60"
      >
        <NativeText className="text-body text-primary">{selected}</NativeText>
        <ChevronsUpDown size={CHEVRON_SIZE} color={colors.primary} />
      </Pressable>
      {anchor ? (
        <MenuPopover anchor={anchor} onClose={() => setAnchor(null)}>
          <MenuOptions {...props} />
        </MenuPopover>
      ) : null}
    </>
  );
}

function Wheel<Value extends TagValue>({
  name,
  options,
  selection,
  onSelect,
}: PickerViewProps<Value>) {
  const [initialIndex] = useState(() => options.findIndex(({ value }) => value === selection));
  // A opção em uso começa no meio da lista.
  const contentOffset = { x: 0, y: Math.max(0, (initialIndex - 1) * WHEEL_ROW_HEIGHT) };

  return (
    <ScrollView
      accessibilityRole="radiogroup"
      accessibilityLabel={name}
      contentOffset={contentOffset}
      className="max-h-[176px]"
      contentContainerClassName="p-1.5"
    >
      {options.map(({ value, label }) => {
        const isSelected = value === selection;
        return (
          <Pressable
            key={value}
            accessibilityRole="radio"
            aria-checked={isSelected}
            onPress={() => onSelect(value)}
            className={`h-11 items-center justify-center rounded-[14px] ${
              isSelected ? 'bg-lavender' : 'hover:bg-secondary active:opacity-60'
            }`}
          >
            <NativeText
              className={
                isSelected ? 'text-card-title text-on-secondary' : 'text-body text-text-secondary'
              }
            >
              {label}
            </NativeText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

// O Picker do SwiftUI nos quatro estilos usados pelo app.
export function Picker<Value extends TagValue>({
  label,
  selection,
  onSelectionChange,
  modifiers,
  children,
}: PickerProps<Value>) {
  const isInsideMenu = useIsInsideMenu();
  const style: PickerStyle = findModifier(modifiers, 'pickerStyle')?.style ?? 'menu';
  const view: PickerViewProps<Value> = {
    name: label ?? findModifier(modifiers, 'accessibilityLabel')?.label ?? '',
    options: optionsOf<Value>(children),
    selection,
    onSelect: onSelectionChange,
  };

  if (style === 'segmented') return <Segments {...view} />;
  if (style === 'wheel') return <Wheel {...view} />;
  return isInsideMenu ? <MenuOptions {...view} /> : <MenuButton {...view} />;
}
