import {
  Children,
  isValidElement,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  useState,
} from 'react';

import { type MenuAnchor, MenuPopover } from './MenuPopover';

interface SlotProps {
  children: ReactNode;
}

function Items({ children }: SlotProps) {
  return children;
}

function Trigger({ children }: SlotProps) {
  return children;
}

function slotOf(children: ReactNode, slot: typeof Items): ReactNode {
  return Children.toArray(children).find(
    (child): child is ReactElement<SlotProps> => isValidElement(child) && child.type === slot,
  );
}

// Menu de contexto na web: botão direito no computador; no celular, segurar (o navegador manda o
// mesmo evento "contextmenu").
export function ContextMenu({ children }: SlotProps) {
  const [anchor, setAnchor] = useState<MenuAnchor | null>(null);
  const open = (event: MouseEvent) => {
    event.preventDefault();
    setAnchor({ x: event.clientX, y: event.clientY, width: 0, height: 0 });
  };

  return (
    // Elemento do navegador: o View do react-native-web não repassa o "contextmenu".
    <div onContextMenu={open} className="flex min-w-0 flex-1 select-none flex-col">
      {slotOf(children, Trigger)}
      {anchor ? (
        <MenuPopover anchor={anchor} onClose={() => setAnchor(null)}>
          {slotOf(children, Items)}
        </MenuPopover>
      ) : null}
    </div>
  );
}

ContextMenu.Items = Items;
ContextMenu.Trigger = Trigger;
