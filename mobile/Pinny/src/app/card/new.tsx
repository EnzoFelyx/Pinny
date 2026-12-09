import { Redirect, useLocalSearchParams } from 'expo-router';
import { z } from 'zod';

import { NewCardScreen } from '@/features/card/view/NewCardScreen';

// Parâmetro vindo da URL (inclusive de deep link): validado antes de usar.
const paramsSchema = z.object({ columnId: z.uuid() });

export default function NewCardRoute() {
  const params = paramsSchema.safeParse(useLocalSearchParams());
  if (!params.success) return <Redirect href="/" />;
  return <NewCardScreen columnId={params.data.columnId} />;
}
