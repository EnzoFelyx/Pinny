import { z } from 'zod';

import { READY_TEMPLATE_IDS } from './template.types';

// Id de modelo vindo da URL (inclusive de deep link): um dos prontos ou o id de um salvo.
export const templateParamsSchema = z.object({
  templateId: z.union([z.enum(READY_TEMPLATE_IDS), z.uuid()]),
});
