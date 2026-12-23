import type { ActionSheetIOSOptions, AlertButton, AlertOptions } from 'react-native';

import { dialogStore } from './dialogStore';

// Alert e ActionSheetIOS para a web, com as mesmas chamadas do React Native (o react-native-web não
// desenha nenhum dos dois). Quem desenha é o DialogHost.
export const Alert = {
  alert(title: string, message?: string, buttons?: AlertButton[], options?: AlertOptions) {
    dialogStore.open({
      kind: 'alert',
      title,
      message,
      buttons: buttons ?? [{ text: 'OK' }],
      onDismiss: options?.onDismiss,
    });
  },
};

export const ActionSheetIOS = {
  showActionSheetWithOptions(options: ActionSheetIOSOptions, callback: (index: number) => void) {
    const { cancelButtonIndex } = options;
    dialogStore.open({
      kind: 'actionSheet',
      title: options.title,
      message: options.message,
      buttons: options.options.map((label, index) => ({
        text: label,
        style: index === cancelButtonIndex ? 'cancel' : 'default',
        onPress: () => callback(index),
      })),
      onDismiss: cancelButtonIndex === undefined ? undefined : () => callback(cancelButtonIndex),
    });
  },
};
