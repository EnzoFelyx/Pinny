import { Redirect, useLocalSearchParams } from 'expo-router';
import { z } from 'zod';

import { ReadOnlyBoardScreen } from '@/features/board/view/ReadOnlyBoardScreen';

// Parâmetro vindo da URL (inclusive de deep link): validado antes de usar.
const paramsSchema = z.object({ boardId: z.uuid() });

export default function ReadOnlyBoardRoute() {
  const params = paramsSchema.safeParse(useLocalSearchParams());
  if (!params.success) return <Redirect href="/" />;
  return <ReadOnlyBoardScreen boardId={params.data.boardId} />;
}
