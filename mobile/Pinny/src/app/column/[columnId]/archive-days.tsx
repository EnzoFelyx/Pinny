import { Redirect, useLocalSearchParams } from 'expo-router';
import { z } from 'zod';

import { ArchiveDaysScreen } from '@/features/automations/view/ArchiveDaysScreen';

// Parâmetro vindo da URL (inclusive de deep link): validado antes de usar.
const paramsSchema = z.object({ columnId: z.uuid() });

export default function ColumnArchiveDaysRoute() {
  const params = paramsSchema.safeParse(useLocalSearchParams());
  if (!params.success) return <Redirect href="/" />;
  return <ArchiveDaysScreen columnId={params.data.columnId} />;
}
