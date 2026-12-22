import { FileText, ShieldCheck } from 'lucide-react-native';
import { Text, View } from 'react-native';

import type { LabelColor } from '@/features/card/model/card.types';

import {
  type LegalDocumentKind,
  useLegalDocumentViewModel,
} from '../viewmodel/useLegalDocumentViewModel';
import { DocumentPanel } from './components/DocumentPanel';
import { SettingsPage } from './components/SettingsPage';

// Ícone e acento de cada documento (Figma "Privacidade", "Termos" e "Licenças").
const appearance = {
  privacy: { icon: ShieldCheck, tone: 'babyBlue' },
  terms: { icon: FileText, tone: 'lavender' },
  licenses: { icon: FileText, tone: 'mint' },
} as const satisfies Record<LegalDocumentKind, { icon: typeof FileText; tone: LabelColor }>;

interface LegalDocumentScreenProps {
  kind: LegalDocumentKind;
}

// Política de privacidade, termos de uso e licenças de código aberto: o bloco de texto e, nas
// licenças, a lista das bibliotecas.
export function LegalDocumentScreen({ kind }: LegalDocumentScreenProps) {
  const vm = useLegalDocumentViewModel(kind);
  const { icon, tone } = appearance[kind];

  return (
    <SettingsPage title={vm.title} subtitle={vm.subtitle} onBack={vm.goBack}>
      <DocumentPanel icon={icon} tone={tone} heading={vm.heading} sections={vm.sections} />
      {vm.licenses.length > 0 ? (
        <View className="gap-2">
          {vm.licenses.map((library) => (
            <View
              key={library.name}
              accessible
              accessibilityLabel={`${library.name}, licença ${library.license}`}
              className="rounded-[18px] bg-surface p-3 shadow-card"
            >
              <Text className="text-card-title text-text-primary">{library.name}</Text>
              <Text className="text-caption text-text-secondary">{library.license}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </SettingsPage>
  );
}
