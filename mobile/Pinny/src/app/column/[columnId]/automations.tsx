import { Redirect, useLocalSearchParams } from 'expo-router';
import { z } from 'zod';

import { AutomationsScreen } from '@/features/automations/view/AutomationsScreen';

// Parâmetro vindo da URL (inclusive de deep link): validado antes de usar.
const paramsSchema = z.object({ columnId: z.uuid() });

export default function ColumnAutomationsRoute() {
  const params = paramsSchema.safeParse(useLocalSearchParams());
  if (!params.success) return <Redirect href="/" />;
  return <AutomationsScreen columnId={params.data.columnId} />;
}
