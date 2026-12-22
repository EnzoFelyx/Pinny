import Constants from 'expo-constants';

// Quem fez o app e como falar com a pessoa (tela "Sobre", política de privacidade e termos).
// O e-mail fica só aqui: pode ser trocado antes de publicar (decisão do autor, 2026-12-21).
export const DEVELOPER_NAME = 'Enzo Felix';
export const CONTACT_EMAIL = 'enzofelyx@gmail.com';

// Versão lida do app.json (nunca escrita à mão em outro lugar).
export const APP_VERSION: string = Constants.expoConfig?.version ?? '';
