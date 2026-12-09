import { Redirect, useLocalSearchParams } from 'expo-router';

import { templateParamsSchema } from '@/features/templates/model/templateParams';
import { RenameTemplateScreen } from '@/features/templates/view/RenameTemplateScreen';

export default function RenameTemplateRoute() {
  const params = templateParamsSchema.safeParse(useLocalSearchParams());
  if (!params.success) return <Redirect href="/" />;
  return <RenameTemplateScreen templateId={params.data.templateId} />;
}
