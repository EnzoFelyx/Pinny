import { useEffect } from 'react';
import { Alert } from 'react-native';

// Pedido de confirmação com o texto já pronto (vem do ViewModel).
export interface DestructiveConfirmRequest {
  title: string;
  message?: string;
  confirmLabel: string;
  cancelLabel: string;
  // default = botão comum (ex.: "Abrir Ajustes"); sem ele, o botão de confirmar é vermelho.
  confirmStyle?: 'default' | 'destructive';
  // Terceira opção, comum (ex.: "Manter os eventos" ao desligar a sincronização).
  secondaryLabel?: string;
}

interface DestructiveConfirmHandlers {
  onConfirm: () => void;
  // Cancelar, tocar fora ou fechar o alerta.
  onCancel: () => void;
  // Só com secondaryLabel no pedido.
  onSecondary?: () => void;
}

// Alerta nativo de confirmação (ex.: apagar coluna ou quadro, ou abrir os Ajustes). Abre
// sempre que chega um pedido; null = nada a confirmar.
export function useDestructiveConfirm(
  request: DestructiveConfirmRequest | null,
  { onConfirm, onCancel, onSecondary }: DestructiveConfirmHandlers,
) {
  useEffect(() => {
    if (!request) return;
    const confirm = {
      text: request.confirmLabel,
      style: request.confirmStyle ?? ('destructive' as const),
      onPress: onConfirm,
    };
    const cancel = { text: request.cancelLabel, style: 'cancel' as const, onPress: onCancel };
    // Com três opções, o iOS empilha os botões: confirmar, a outra opção e, embaixo, cancelar.
    const buttons = request.secondaryLabel
      ? [confirm, { text: request.secondaryLabel, onPress: onSecondary }, cancel]
      : [cancel, confirm];
    Alert.alert(request.title, request.message, buttons, { cancelable: true, onDismiss: onCancel });
  }, [request, onConfirm, onCancel, onSecondary]);
}
