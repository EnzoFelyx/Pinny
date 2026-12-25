# Versão web (demonstração do portfólio)

O app roda no navegador só como demonstração, dentro do portfólio (`/demos/pinny`). O produto continua sendo o app de iPhone.

- **2026-12-23 — App exportado pelo Expo, e não um quadro refeito à parte** (pedido do autor, como no Memory Game). As telas são as mesmas do iPhone; o que muda fica em arquivos `.web.ts(x)` e em `src/web/`.
- **2026-12-23 — O que é nativo é trocado no `metro.config.js`, só com `platform === 'web'`:** os menus e seletores do `@expo/ui/swift-ui` (`src/web/swiftUi`), a pilha do Expo Router (`src/web/navigation`, com folhas e animação), `Alert` e `ActionSheetIOS` (`src/web/dialogs`). O build do iPhone não passa por ali.
- **2026-12-23 — SQLite em memória, com cópia no IndexedDB** (`src/web/database`). A versão web do `expo-sqlite` depende de `SharedArrayBuffer`, que exigiria isolar o site inteiro (COOP/COEP). Usa o WebAssembly que já vem no pacote, sem biblioteca nova.
- **2026-12-23 — Fora da web:** voz, calendário do iPhone, lembretes, Live Activity, chacoalhar e a janela que pergunta o nome. As telas escondem essas partes por `DEVICE_FEATURES` (`src/constants/deviceFeatures`).
- **2026-12-23 — Conteúdo de exemplo** na primeira visita (`src/web/demo`). "Apagar todos os meus dados" e recarregar traz o exemplo de volta.
- **2026-12-24 — Área segura vinda da moldura do portfólio** (pedido do autor): dentro do celular do site, `useSafeAreaInsets` devolve a barra de status e o indicador de início, e as abas, as telas e as folhas da web usam esses valores. Na tela cheia do navegador continua zero, com uma margem de 12 no lugar.
- **2026-12-24 — Barra de status transparente na web** (pedido do autor): o `ScrollView` da web (`src/web/ScrollView.tsx`) entende `contentInsetAdjustmentBehavior="automatic"` como o iOS, com a área segura dentro do conteúdo, que rola por baixo da barra. Vale também para as telas internas de Ajustes. Telas com topo fixo (quadro, pasta, cartão, Busca) não mudam.
- **Bibliotecas:** `react-dom` e `react-native-web`, nas versões que o Expo SDK 58 indica. São exigidas pelo Expo para exportar para a web.

## Atualizar a demonstração

No repositório do portfólio: `npm run demo:pinny -- <pasta mobile/Pinny>`. O script roda `npm run build:demo` aqui e copia o resultado.
