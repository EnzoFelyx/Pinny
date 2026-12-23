import { createContext, type ReactNode, useContext, useState } from 'react';
import {
  type LayoutChangeEvent,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';

// Retângulo da tela em que o menu se apoia (o botão, ou o ponto do clique com o botão direito).
export interface MenuAnchor {
  x: number;
  y: number;
  width: number;
  height: number;
}

const MENU_WIDTH = 250;
const MENU_GAP = 6;
const SCREEN_MARGIN = 12;

// Fecha o menu em volta. Os itens chamam antes de agir.
const CloseMenuContext = createContext<(() => void) | null>(null);
export const useIsInsideMenu = () => useContext(CloseMenuContext) !== null;
export const useCloseMenu = () => useContext(CloseMenuContext) ?? (() => undefined);

interface MenuPopoverProps {
  anchor: MenuAnchor;
  onClose: () => void;
  children: ReactNode;
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));

// Menu suspenso da web: abre embaixo do botão (ou em cima, se não couber), sempre dentro da tela, e
// fecha ao escolher, ao tocar fora ou com Esc.
export function MenuPopover({ anchor, onClose, children }: MenuPopoverProps) {
  const screen = useWindowDimensions();
  const [height, setHeight] = useState<number | null>(null);
  const measure = (event: LayoutChangeEvent) => setHeight(event.nativeEvent.layout.height);

  const maxHeight = screen.height - SCREEN_MARGIN * 2;
  const menuHeight = Math.min(height ?? 0, maxHeight);
  const below = anchor.y + anchor.height + MENU_GAP;
  const fitsBelow = below + menuHeight <= screen.height - SCREEN_MARGIN;
  const position = {
    top: clamp(
      fitsBelow ? below : anchor.y - MENU_GAP - menuHeight,
      SCREEN_MARGIN,
      Math.max(SCREEN_MARGIN, screen.height - SCREEN_MARGIN - menuHeight),
    ),
    left: clamp(
      anchor.x + anchor.width / 2 > screen.width / 2
        ? anchor.x + anchor.width - MENU_WIDTH
        : anchor.x,
      SCREEN_MARGIN,
      screen.width - SCREEN_MARGIN - MENU_WIDTH,
    ),
    maxHeight,
    // Só aparece depois de medido, já no lugar certo.
    opacity: height === null ? 0 : 1,
  };

  return (
    <Modal transparent animationType="none" onRequestClose={onClose}>
      <Pressable
        accessibilityElementsHidden
        tabIndex={-1}
        onPress={onClose}
        style={StyleSheet.absoluteFill}
      />
      <View
        accessibilityRole="menu"
        style={[styles.menu, position]}
        className="overflow-hidden rounded-[18px] border border-border bg-surface shadow-lifted"
      >
        <ScrollView>
          <View onLayout={measure} className="py-1.5">
            <CloseMenuContext value={onClose}>{children}</CloseMenuContext>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({ menu: { position: 'absolute', width: MENU_WIDTH } });
