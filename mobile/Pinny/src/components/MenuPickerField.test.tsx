import { render, screen } from '@testing-library/react-native';
import { Folder } from 'lucide-react-native';

import { MenuPickerField } from './MenuPickerField';

const folders = [
  { value: 'a', label: 'Pessoal' },
  { value: 'b', label: 'Trabalho' },
];

// O menu é nativo (SwiftUI) e não roda no Jest: aqui só a caixa desenhada pelo app. O texto da
// caixa fica escondido do VoiceOver (o menu é lido como "Pasta, Trabalho").
describe('MenuPickerField', () => {
  test('shows the label and the chosen option', async () => {
    await render(
      <MenuPickerField
        label="Pasta"
        icon={Folder}
        options={folders}
        value="b"
        onChange={jest.fn()}
      />,
    );

    expect(screen.getByText('Pasta')).toBeTruthy();
    expect(screen.getByText('Trabalho', { includeHiddenElements: true })).toBeTruthy();
    expect(screen.queryByText('Pessoal', { includeHiddenElements: true })).toBeNull();
  });
});
