import Svg, { Path, Rect } from 'react-native-svg';

import { colors } from '@/theme';

export type TabName = 'index' | 'templates' | 'calendar' | 'settings' | 'search';

interface TabIconProps {
  name: TabName;
  isFocused: boolean;
}

const ICON_SIZE = 26;
const STROKE = 1.7;
const ACTIVE_STROKE = 2.4;

// Os ícones das abas (assets/images/tabs) para a web: contorno na aba parada e preenchido na aba em
// uso, como na tab bar do iOS, que lê os SVGs direto do catálogo de imagens do Xcode.
export function TabIcon({ name, isFocused }: TabIconProps) {
  const stroke = isFocused ? colors.onSecondary : colors.textSecondary;
  const fill = isFocused ? stroke : 'none';
  const shape = { stroke, fill, strokeWidth: STROKE, strokeLinejoin: 'round' } as const;
  const line = { stroke, strokeWidth: STROKE, strokeLinecap: 'round' } as const;
  // Detalhe por cima da forma preenchida.
  const detail = { ...line, stroke: isFocused ? colors.surface : stroke } as const;

  return (
    <Svg width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 21 21" fill="none">
      {name === 'index' ? (
        <>
          <Rect x={2.625} y={8.75} width={15.75} height={9.625} rx={1.75} {...shape} />
          <Path d="M4.375 5.6875H16.625M6.125 2.625H14.875" {...line} />
        </>
      ) : null}
      {name === 'templates' ? (
        <>
          <Rect x={2.625} y={2.625} width={15.75} height={6.125} rx={0.875} {...shape} />
          <Rect x={2.625} y={12.25} width={7.875} height={6.125} rx={0.875} {...shape} />
          <Rect x={14} y={12.25} width={4.375} height={6.125} rx={0.875} {...shape} />
        </>
      ) : null}
      {name === 'calendar' ? (
        <>
          <Path d="M7 1.75V5.25M14 1.75V5.25" {...line} />
          <Rect x={2.625} y={3.5} width={15.75} height={15.75} rx={1.75} {...shape} />
          <Path d="M3.9 8.75H17.1" {...detail} />
          <Path
            d="M7 12.25H7.01M10.5 12.25H10.51M14 12.25H14.01M7 15.75H7.01M10.5 15.75H10.51M14 15.75H14.01"
            {...detail}
          />
        </>
      ) : null}
      {name === 'settings' ? (
        <Path
          d="M8.75 4.375H2.625M10.5 16.625H2.625M12.25 2.625V6.125M12.25 4.375H18.375M14 14.875V18.375M14 16.625H18.375M18.375 10.5H10.5M7 8.75V12.25M7 10.5H2.625"
          {...line}
          strokeWidth={isFocused ? ACTIVE_STROKE : STROKE}
        />
      ) : null}
      {name === 'search' ? (
        <Path
          d="M15.3 15.3L18.4 18.4M9.6 16.6A7 7 0 1 0 9.6 2.6A7 7 0 0 0 9.6 16.6Z"
          {...line}
          strokeWidth={isFocused ? ACTIVE_STROKE : STROKE}
        />
      ) : null}
    </Svg>
  );
}
