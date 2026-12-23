import { useSyncExternalStore } from 'react';
import { type AlertButton, Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { type DialogRequest, dialogStore } from './dialogStore';

const layoutClass: Record<DialogRequest['kind'], string> = {
  alert: 'items-center justify-center p-6',
  actionSheet: 'items-center justify-end p-3',
};

const buttonTextClass: Record<NonNullable<AlertButton['style']>, string> = {
  default: 'text-body text-on-secondary',
  cancel: 'text-card-title text-on-secondary',
  destructive: 'text-body text-alert',
};

// Janela dos alertas e das folhas de ações na web, no lugar do UIAlertController do iOS.
export function DialogHost() {
  const dialog = useSyncExternalStore(dialogStore.subscribe, dialogStore.get, dialogStore.get);
  if (!dialog) return null;

  const dismiss = () => {
    dialogStore.close();
    dialog.onDismiss?.();
  };
  const choose = (button: AlertButton) => {
    dialogStore.close();
    button.onPress?.();
  };
  // Dois botões num alerta ficam lado a lado, como no iOS.
  const isRow = dialog.kind === 'alert' && dialog.buttons.length === 2;

  return (
    <Modal transparent animationType="fade" onRequestClose={dismiss}>
      <View className={`flex-1 ${layoutClass[dialog.kind]}`}>
        <Pressable
          accessibilityElementsHidden
          tabIndex={-1}
          onPress={dismiss}
          style={StyleSheet.absoluteFill}
          className="bg-overlay"
        />
        <View
          accessibilityRole="alert"
          className="w-full max-w-[340px] overflow-hidden rounded-[24px] bg-surface shadow-lifted"
        >
          {dialog.title || dialog.message ? (
            <View className="gap-1.5 px-5 pb-4 pt-5">
              {dialog.title ? (
                <Text
                  accessibilityRole="header"
                  className="text-center text-subtitle text-text-primary"
                >
                  {dialog.title}
                </Text>
              ) : null}
              {dialog.message ? (
                <Text className="text-center text-body text-text-secondary">{dialog.message}</Text>
              ) : null}
            </View>
          ) : null}
          <View className={isRow ? 'flex-row' : ''}>
            {dialog.buttons.map((button, index) => (
              <Pressable
                key={button.text}
                accessibilityRole="button"
                onPress={() => choose(button)}
                className={`min-h-[48px] items-center justify-center border-t border-border px-3 hover:bg-secondary active:bg-secondary ${
                  isRow ? 'flex-1' : ''
                } ${isRow && index > 0 ? 'border-l' : ''}`}
              >
                <Text className={buttonTextClass[button.style ?? 'default']}>{button.text}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
}
