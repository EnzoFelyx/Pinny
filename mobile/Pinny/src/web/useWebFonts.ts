import { Nunito_500Medium } from '@expo-google-fonts/nunito/500Medium';
import { Nunito_700Bold } from '@expo-google-fonts/nunito/700Bold';
import { Nunito_800ExtraBold } from '@expo-google-fonts/nunito/800ExtraBold';
import { useFonts } from 'expo-font';

import { fontFamily } from '@/theme';

// No iPhone, a fonte entra no app pelo plugin expo-font (app.json). Na web, ela é carregada aqui,
// com os mesmos nomes.
export function useWebFonts(): boolean {
  const [isLoaded, error] = useFonts({
    [fontFamily.medium]: Nunito_500Medium,
    [fontFamily.bold]: Nunito_700Bold,
    [fontFamily.extraBold]: Nunito_800ExtraBold,
  });
  // Sem a fonte (arquivo que não chegou), o app abre com a do navegador.
  return isLoaded || error !== null;
}
