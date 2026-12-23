// Modificadores do @expo/ui/swift-ui usados pelo app, para a web: cada um só guarda o que pediram, e
// os componentes de ./index leem o que faz sentido no navegador. Os outros são ignorados.
export type WebModifier =
  | { type: 'accessibilityLabel'; label: string }
  | { type: 'pickerStyle'; style: PickerStyle }
  | { type: 'datePickerStyle'; style: DatePickerStyle }
  | { type: 'tag'; value: TagValue }
  | { type: 'frame'; width?: number; height?: number }
  | { type: 'rotation'; degrees: number }
  | { type: 'surface' }
  | { type: 'ignored' };

export type PickerStyle = 'segmented' | 'inline' | 'menu' | 'wheel';
export type DatePickerStyle = 'compact' | 'graphical';
export type TagValue = string | number;

const ignored = (): WebModifier => ({ type: 'ignored' });

export const accessibilityLabel = (label: string): WebModifier => ({
  type: 'accessibilityLabel',
  label,
});
export const pickerStyle = (style: PickerStyle): WebModifier => ({ type: 'pickerStyle', style });
export const datePickerStyle = (style: DatePickerStyle): WebModifier => ({
  type: 'datePickerStyle',
  style,
});
export const tag = (value: TagValue): WebModifier => ({ type: 'tag', value });
export const frame = (size: { width?: number; height?: number }): WebModifier => ({
  type: 'frame',
  ...size,
});
export const rotationEffect = (degrees: number): WebModifier => ({ type: 'rotation', degrees });
// Vidro ou superfície clara atrás do ícone: na web, sempre a superfície clara com borda.
export const glassEffect = (): WebModifier => ({ type: 'surface' });
export const backgroundOverlay = (): WebModifier => ({ type: 'surface' });
export const clipShape = ignored;
export const contentShape = ignored;
export const foregroundStyle = ignored;
export const padding = ignored;
export const environment = ignored;
export const tint = ignored;
export const dynamicTypeSize = ignored;
export const shapes = { rectangle: () => null };

export function findModifier<T extends WebModifier['type']>(
  modifiers: readonly WebModifier[] | undefined,
  type: T,
): Extract<WebModifier, { type: T }> | undefined {
  return modifiers?.find(
    (modifier): modifier is Extract<WebModifier, { type: T }> => modifier.type === type,
  );
}
