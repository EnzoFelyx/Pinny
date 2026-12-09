import { Redirect, useLocalSearchParams } from 'expo-router';

import { templateParamsSchema } from '@/features/templates/model/templateParams';
import { NewBoardFromTemplateScreen } from '@/features/templates/view/NewBoardFromTemplateScreen';

export default function NewBoardFromTemplateRoute() {
  const params = templateParamsSchema.safeParse(useLocalSearchParams());
  if (!params.success) return <Redirect href="/" />;
  return <NewBoardFromTemplateScreen templateId={params.data.templateId} />;
}
