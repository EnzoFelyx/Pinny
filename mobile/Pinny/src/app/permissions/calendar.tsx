import { useLocalSearchParams } from 'expo-router';
import { z } from 'zod';

import { CalendarPermissionScreen } from '@/features/calendarSync/view/CalendarPermissionScreen';

// Para que o acesso foi pedido: sincronizar os prazos (padrão) ou mostrar os eventos do celular.
// Validado antes de usar (pode vir de deep link); valor estranho vira o padrão.
const paramsSchema = z.object({ purpose: z.enum(['sync', 'events']).catch('sync') });

export default function CalendarPermissionRoute() {
  const { purpose } = paramsSchema.parse({ purpose: useLocalSearchParams().purpose });
  return <CalendarPermissionScreen purpose={purpose} />;
}
