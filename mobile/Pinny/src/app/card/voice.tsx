import { Redirect, useLocalSearchParams } from 'expo-router';
import { z } from 'zod';

import { VoiceScreen } from '@/features/voice/view/VoiceScreen';

// Parâmetro vindo da URL (inclusive de deep link): validado antes de usar.
const paramsSchema = z.object({ columnId: z.uuid() });

export default function VoiceRoute() {
  const params = paramsSchema.safeParse(useLocalSearchParams());
  if (!params.success) return <Redirect href="/" />;
  return <VoiceScreen columnId={params.data.columnId} />;
}
