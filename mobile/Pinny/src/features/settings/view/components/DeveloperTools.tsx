import { Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { ptBR } from '@/i18n/pt-BR';

import { useDeveloperTools } from '../../viewmodel/useDeveloperTools';

const text = ptBR.settings;

// Galeria de componentes e testes de desempenho: só aparecem em desenvolvimento (__DEV__).
export function DeveloperTools() {
  const vm = useDeveloperTools();
  if (!vm.isVisible) return null;

  return (
    <View className="gap-3">
      <Button label={text.componentGallery} variant="secondary" onPress={vm.openComponentGallery} />
      <Button
        label={text.stressHeavy}
        variant="secondary"
        disabled={vm.isSeeding}
        onPress={vm.createHeavyBoard}
      />
      <Button
        label={text.stressExtreme}
        variant="secondary"
        disabled={vm.isSeeding}
        onPress={vm.createExtremeBoard}
      />
      {vm.largeFolderOptions.map((option) => (
        <Button
          key={option.boardCount}
          label={option.label}
          variant="secondary"
          disabled={vm.isSeeding}
          onPress={option.create}
        />
      ))}
      {vm.devFeedback ? (
        <Text
          accessibilityLiveRegion="polite"
          className="text-center text-caption text-text-secondary"
        >
          {vm.devFeedback}
        </Text>
      ) : null}
    </View>
  );
}
