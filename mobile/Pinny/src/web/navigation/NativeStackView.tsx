import { createContext, type ReactNode, useContext } from 'react';
import { View } from 'react-native';

import { DialogHost } from '../dialogs/DialogHost';
import { SheetLayer } from './SheetLayer';
import { StackLayer } from './StackLayer';

interface ScreenOptions {
  presentation?: string;
  sheetAllowedDetents?: 'fitToContents' | number[];
}

interface StackDescriptor {
  options: ScreenOptions;
  navigation: { goBack: () => void };
  render: () => ReactNode;
}

interface NativeStackViewProps {
  state: { index: number; routes: readonly { key: string }[] };
  descriptors: Readonly<Record<string, StackDescriptor>>;
  isPreloaded: (key: string) => boolean;
}

const SHEET = 'formSheet';
const TRANSPARENT = 'transparentModal';

// Só a pilha de fora desenha os alertas.
const NestedStackContext = createContext(false);

// Folha com lista longa (duas paradas): a altura da primeira parada. As outras têm a altura do
// conteúdo.
function sheetFraction({ sheetAllowedDetents }: ScreenOptions): number | null {
  if (!Array.isArray(sheetAllowedDetents) || sheetAllowedDetents.length < 2) return null;
  return sheetAllowedDetents[0] ?? null;
}

// Pilha de telas do Expo Router na web (o metro.config.js troca a original por esta). A original não
// tem folhas nem animação no navegador; esta faz as duas coisas com as mesmas opções do
// app/_layout.tsx. Cada tela desenha o próprio topo, então não há cabeçalho aqui.
export function NativeStackView({ state, descriptors, isPreloaded }: NativeStackViewProps) {
  const isNested = useContext(NestedStackContext);
  const presentationOf = (key: string) => descriptors[key]?.options.presentation;
  const isOpaque = (key: string) =>
    presentationOf(key) !== SHEET && presentationOf(key) !== TRANSPARENT;
  // A tela opaca mais de cima e a de baixo dela (que aparece durante a animação) ficam à vista.
  const opaqueIndexes = state.routes.flatMap(({ key }, index) =>
    isOpaque(key) && !isPreloaded(key) ? [index] : [],
  );
  const firstVisible = opaqueIndexes.at(-2) ?? 0;

  return (
    <NestedStackContext value>
      <View className="flex-1 overflow-hidden bg-background">
        {state.routes.map(({ key }, index) => {
          const descriptor = descriptors[key];
          if (!descriptor) return null;
          const isFront = index === state.index;
          if (presentationOf(key) === SHEET) {
            return (
              <SheetLayer
                key={key}
                isFront={isFront}
                heightFraction={sheetFraction(descriptor.options)}
                onClose={descriptor.navigation.goBack}
              >
                {descriptor.render()}
              </SheetLayer>
            );
          }
          return (
            <StackLayer
              key={key}
              kind={isOpaque(key) ? 'screen' : 'transparent'}
              isFront={isFront}
              isHidden={index < firstVisible || isPreloaded(key)}
              isAnimated={index > 0}
            >
              {descriptor.render()}
            </StackLayer>
          );
        })}
      </View>
      {isNested ? null : <DialogHost />}
    </NestedStackContext>
  );
}
