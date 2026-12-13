import { Check, MicOff } from 'lucide-react-native';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { HighlightPanel } from '@/components/HighlightPanel';
import { ScreenHeader } from '@/components/ScreenHeader';
import { ptBR } from '@/i18n/pt-BR';
import { colors } from '@/theme';

import { useVoiceViewModel } from '../viewmodel/useVoiceViewModel';
import { MicrophoneButton } from './components/MicrophoneButton';
import { SoundWave } from './components/SoundWave';
import { VoicePreviewCard } from './components/VoicePreviewCard';

const text = ptBR.voice;
const titleLabels = { action: text.title, hint: '', input: text.title };

interface VoiceScreenProps {
  columnId: string;
}

// Tela de voz (Figma "Voz · Agendamento com IA"): o microfone com a onda sonora, "Você disse" com
// a transcrição ao vivo e a prévia do cartão com "Editar" e "Confirmar". Sem o português no
// aparelho ou com o microfone negado, explica e oferece escrever o cartão.
export function VoiceScreen({ columnId }: VoiceScreenProps) {
  const vm = useVoiceViewModel(columnId);

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.screen}>
      <ScreenHeader
        title={text.title}
        subtitle=""
        isLoading={false}
        errorText={null}
        onBack={vm.goBack}
        renameLabels={titleLabels}
        renderMenu={() => null}
      />
      {/* pt-3: o halo do microfone cresce ao respirar e a rolagem cortaria o topo dele. */}
      <ScrollView contentContainerClassName="gap-5 px-6 pb-6 pt-3">
        {vm.blocked ? (
          <HighlightPanel
            icon={MicOff}
            tone="lavender"
            title={vm.blocked.title}
            message={vm.blocked.message}
          />
        ) : (
          <View className="items-center gap-3">
            <MicrophoneButton
              state={vm.microphone}
              disabled={!vm.canUseMicrophone}
              onPress={vm.toggleListening}
            />
            {/* A onda é da escuta: depois da fala, sai do layout e o estado sobe para perto do check. */}
            {vm.showsWave ? <SoundWave subscribeVolume={vm.subscribeVolume} /> : null}
            <View accessible className="items-center gap-1">
              <Text accessibilityLiveRegion="polite" className="text-tag text-on-secondary">
                {vm.statusText}
              </Text>
              {vm.statusHint ? (
                <Text className="text-center text-caption text-text-secondary">
                  {vm.statusHint}
                </Text>
              ) : null}
            </View>
          </View>
        )}

        {vm.transcript ? (
          <View accessible className="gap-2 rounded-[24px] bg-surface p-4 shadow-card">
            <Text className="text-tag uppercase text-text-secondary">{text.youSaid}</Text>
            <Text className="text-subtitle text-text-primary">{text.quoted(vm.transcript)}</Text>
          </View>
        ) : null}

        {vm.notice ? (
          <Text accessibilityLiveRegion="polite" className="text-center text-body text-alert">
            {vm.notice}
          </Text>
        ) : null}

        {vm.preview ? (
          <>
            <VoicePreviewCard preview={vm.preview} />
            <Text className="text-center text-caption text-text-secondary">{text.footnote}</Text>
          </>
        ) : null}
      </ScrollView>

      <View className="flex-row gap-3 px-6 pb-2 pt-3">
        {vm.preview ? (
          <>
            <View className="flex-1">
              <Button label={text.edit} variant="secondary" onPress={vm.edit} />
            </View>
            <View className="flex-1">
              <Button label={text.confirm} icon={Check} onPress={vm.confirm} />
            </View>
          </>
        ) : vm.blocked ? (
          <View className="flex-1 gap-3">
            {vm.blocked.canOpenSettings ? (
              <Button label={text.openSettings} onPress={vm.openSettings} />
            ) : null}
            <Button label={text.writeInstead} variant="secondary" onPress={vm.writeInstead} />
          </View>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

// SafeAreaView não aceita className (REGRAS.md, regra 5).
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
});
