export interface DeviceFeatures {
  // Calendário do iPhone (sincronizar os prazos e mostrar os eventos na Agenda).
  calendar: boolean;
  // Lembretes por notificação local.
  notifications: boolean;
  // Chacoalhar para desfazer.
  shake: boolean;
  // Criar cartão falando, com a IA do aparelho.
  voice: boolean;
}

// O que depende do aparelho. As telas escondem a opção do que não existe onde o app está rodando.
export const DEVICE_FEATURES: DeviceFeatures = {
  calendar: true,
  notifications: true,
  shake: true,
  voice: true,
};
