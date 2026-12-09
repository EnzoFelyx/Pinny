import { Redirect, useLocalSearchParams } from 'expo-router';
import { z } from 'zod';

import { PRIORITIES } from '@/db/schema';
import { NewCardScreen } from '@/features/card/view/NewCardScreen';

// Parâmetros vindos da URL (inclusive de deep link): validados antes de usar. O título, a
// descrição, o prazo e a prioridade vêm do "Editar" da tela de voz.
const paramsSchema = z.object({
  columnId: z.uuid(),
  title: z.string().max(200).optional(),
  description: z.string().max(2000).optional(),
  dueAt: z.iso.datetime().optional(),
  priority: z.enum(PRIORITIES).optional(),
});

export default function NewCardRoute() {
  const params = paramsSchema.safeParse(useLocalSearchParams());
  if (!params.success) return <Redirect href="/" />;
  const { columnId, ...prefill } = params.data;
  return <NewCardScreen columnId={columnId} prefill={prefill} />;
}
