import { fireEvent, render, screen } from '@testing-library/react-native';
import { Bell } from 'lucide-react-native';

import { PermissionSheet } from './PermissionSheet';

// A altura da folha é ajustada pela navegação nativa, que não existe no Jest.
jest.mock('@/hooks/useSheetFitDetent', () => ({ useSheetFitDetent: jest.fn() }));

async function renderSheet(isAsking = false) {
  const onContinue = jest.fn();
  const onNotNow = jest.fn();
  await render(
    <PermissionSheet
      title="Ative as notificações"
      message="Para receber os lembretes."
      icon={Bell}
      tone="lavender"
      continueLabel="Continuar"
      notNowLabel="Agora não"
      isAsking={isAsking}
      onContinue={onContinue}
      onNotNow={onNotNow}
    />,
  );
  return { onContinue, onNotNow };
}

describe('PermissionSheet', () => {
  test('explains why and offers "Continuar" and a visible "Agora não"', async () => {
    const { onContinue, onNotNow } = await renderSheet();

    expect(screen.getByRole('header', { name: 'Ative as notificações' })).toBeTruthy();
    expect(screen.getByLabelText('Para receber os lembretes.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Continuar' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Agora não' }));

    expect(onContinue).toHaveBeenCalledTimes(1);
    expect(onNotNow).toHaveBeenCalledTimes(1);
  });

  test('"Continuar" is off while the system prompt is open', async () => {
    await renderSheet(true);

    expect(screen.getByRole('button', { name: 'Continuar' })).toBeDisabled();
  });
});
