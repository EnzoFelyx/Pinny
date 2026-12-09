import { Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { OptionRow } from '@/components/OptionRow';
import { SheetLayout } from '@/components/SheetLayout';
import { EventDots } from '@/features/calendar/view/components/EventDots';

import { usePhoneCalendarsViewModel } from '../viewmodel/usePhoneCalendarsViewModel';

// Folha "Calendários na Agenda" (aberta pela linha "Calendários" do pé da Agenda): cada
// calendário do iPhone com o pontinho da cor dele e a caixa de seleção.
export function PhoneCalendarsScreen() {
  const vm = usePhoneCalendarsViewModel();

  return (
    <SheetLayout
      title={vm.title}
      footer={
        <>
          <Text className="text-caption text-text-secondary">{vm.hint}</Text>
          <Button label={vm.doneLabel} onPress={vm.done} />
        </>
      }
    >
      {vm.emptyText ? <Text className="text-body text-text-secondary">{vm.emptyText}</Text> : null}
      <View className="gap-1">
        {vm.calendars.map((calendar) => (
          <OptionRow
            key={calendar.id}
            label={calendar.title}
            isSelected={calendar.isChosen}
            isMultiple
            onPress={() => vm.toggle(calendar.id)}
            content={
              <View className="flex-1 flex-row items-center gap-2.5">
                <EventDots colors={calendar.color ? [calendar.color] : []} />
                <Text numberOfLines={1} className="flex-1 text-body text-text-primary">
                  {calendar.title}
                </Text>
              </View>
            }
          />
        ))}
      </View>
    </SheetLayout>
  );
}
