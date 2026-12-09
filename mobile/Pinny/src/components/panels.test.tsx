import { fireEvent, render, screen } from '@testing-library/react-native';
import { CalendarDays } from 'lucide-react-native';

import { HighlightPanel } from './HighlightPanel';
import { ToggleRow } from './ToggleRow';

describe('HighlightPanel', () => {
  test('is read as one piece, title and message', async () => {
    await render(
      <HighlightPanel
        icon={CalendarDays}
        tone="babyBlue"
        title="Um dia livre por aqui"
        message="Nenhum cartão vence neste dia."
      />,
    );

    expect(
      screen.getByLabelText('Um dia livre por aqui. Nenhum cartão vence neste dia.'),
    ).toBeTruthy();
  });
});

describe('ToggleRow', () => {
  test('reads the label with the hint and switches', async () => {
    const onValueChange = jest.fn();
    await render(
      <ToggleRow
        label="Incluir os cartões"
        hint="3 cartões, sem prazos nem fotos"
        value
        onValueChange={onValueChange}
      />,
    );

    await fireEvent.press(
      screen.getByRole('switch', { name: 'Incluir os cartões, 3 cartões, sem prazos nem fotos' }),
    );

    expect(onValueChange).toHaveBeenCalledWith(false);
  });
});
