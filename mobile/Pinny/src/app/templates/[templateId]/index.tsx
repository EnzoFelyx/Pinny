import { Redirect, useLocalSearchParams } from 'expo-router';

import { templateParamsSchema } from '@/features/templates/model/templateParams';
import { TemplatePreviewScreen } from '@/features/templates/view/TemplatePreviewScreen';

export default function TemplatePreviewRoute() {
  const params = templateParamsSchema.safeParse(useLocalSearchParams());
  if (!params.success) return <Redirect href="/" />;
  return <TemplatePreviewScreen templateId={params.data.templateId} />;
}
