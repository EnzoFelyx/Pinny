import { CalendarDays } from 'lucide-react-native';
import { ScrollView, Text, View } from 'react-native';

import { GlassTextButton } from '@/components/GlassTextButton';
import { HighlightPanel } from '@/components/HighlightPanel';
import { SegmentedControl } from '@/components/SegmentedControl';
import { DEVICE_FEATURES } from '@/constants/deviceFeatures';
import { CalendarSyncToggle } from '@/features/calendarSync/view/CalendarSyncToggle';
import { PhoneEventsToggle } from '@/features/calendarSync/view/PhoneEventsToggle';
import { ptBR } from '@/i18n/pt-BR';

import { useAgendaViewModel } from '../viewmodel/useAgendaViewModel';
import { AgendaCardRow } from './components/AgendaCardRow';
import { AgendaSkeleton } from './components/AgendaSkeleton';
import { MonthGrid } from './components/MonthGrid';
import { PeriodNavigator } from './components/PeriodNavigator';
import { PhoneEventRow } from './components/PhoneEventRow';
import { WeekStrip } from './components/WeekStrip';

// Aba Agenda (Figma "Agenda · Visão mensal/semanal", com os estados vazios da versão nova): o
// título com "Hoje", Mês/Semana, o calendário num cartão claro e a lista do dia escolhido.
export function AgendaScreen() {
  const vm = useAgendaViewModel();

  return (
    <View className="flex-1 bg-background">
      {/* "automatic" deixa o iOS somar a área segura e a altura da tab bar de vidro. */}
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerClassName="gap-[18px] px-6 pb-8 pt-2"
      >
        <View className="gap-1.5">
          <View className="flex-row items-center justify-between">
            <Text accessibilityRole="header" className="text-hero text-text-primary">
              {vm.title}
            </Text>
            <GlassTextButton
              label={vm.todayLabel}
              accessibilityLabel={vm.todayA11y}
              onPress={vm.goToday}
            />
          </View>
          <Text className="text-body text-text-secondary">{vm.subtitle}</Text>
        </View>

        <SegmentedControl
          options={vm.modeOptions}
          value={vm.mode}
          onChange={vm.changeMode}
          accessibilityLabel={ptBR.calendar.modesA11y}
        />

        <View className="gap-2 rounded-[24px] bg-surface p-3 shadow-card">
          <PeriodNavigator
            title={vm.periodTitle}
            previousA11y={vm.previousA11y}
            nextA11y={vm.nextA11y}
            onPrevious={vm.goPrevious}
            onNext={vm.goNext}
          />
          {vm.mode === 'month' ? (
            <MonthGrid
              weekdayHeaders={vm.weekdayHeaders}
              weeks={vm.monthWeeks}
              onSelectDay={vm.selectDay}
            />
          ) : (
            <WeekStrip days={vm.weekDays} onSelectDay={vm.selectDay} />
          )}
        </View>

        {vm.errorText ? (
          <Text accessibilityLiveRegion="polite" className="text-body text-alert">
            {vm.errorText}
          </Text>
        ) : null}

        {vm.isLoading ? <AgendaSkeleton /> : null}

        {!vm.isLoaded ? null : vm.isMonthEmpty ? (
          <HighlightPanel
            icon={CalendarDays}
            tone="babyBlue"
            title={vm.empty.monthTitle}
            message={vm.empty.monthMessage}
          />
        ) : (
          <View className="gap-3">
            <View className="flex-row items-baseline justify-between gap-3">
              <Text accessibilityRole="header" className="flex-1 text-subtitle text-text-primary">
                {vm.dayTitle}
              </Text>
              {vm.dayCountText ? (
                <Text className="text-caption text-text-secondary">{vm.dayCountText}</Text>
              ) : null}
            </View>
            {vm.dayItems.length === 0 ? (
              <HighlightPanel
                icon={CalendarDays}
                tone="babyBlue"
                title={vm.empty.dayTitle}
                message={vm.empty.dayMessage}
              />
            ) : (
              vm.dayItems.map((entry) =>
                entry.kind === 'card' ? (
                  <AgendaCardRow
                    key={entry.key}
                    card={entry.item}
                    hint={vm.openCardHint}
                    onOpen={vm.openCard}
                  />
                ) : (
                  <PhoneEventRow
                    key={entry.key}
                    event={entry.item}
                    hint={vm.openEventHint}
                    onOpen={vm.openEvent}
                  />
                ),
              )
            )}
          </View>
        )}

        {DEVICE_FEATURES.calendar ? <CalendarSyncToggle /> : null}
        {DEVICE_FEATURES.calendar ? <PhoneEventsToggle /> : null}
      </ScrollView>
    </View>
  );
}
