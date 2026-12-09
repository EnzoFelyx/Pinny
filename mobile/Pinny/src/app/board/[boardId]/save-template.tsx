import { Redirect, useLocalSearchParams } from 'expo-router';
import { z } from 'zod';

import { SaveTemplateScreen } from '@/features/templates/view/SaveTemplateScreen';

// Parâmetro vindo da URL (inclusive de deep link): validado antes de usar.
const paramsSchema = z.object({ boardId: z.uuid() });

export default function SaveTemplateRoute() {
  const params = paramsSchema.safeParse(useLocalSearchParams());
  if (!params.success) return <Redirect href="/" />;
  return <SaveTemplateScreen boardId={params.data.boardId} />;
}
