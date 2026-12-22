# Decisões: Componentes base

> Parte da seção 9 do `CLAUDE.md`. Decisões novas deste tema entram aqui, com data. Leia quando: ao mexer em ícones, cartão, coluna, toggle, campo de texto ou bloco de destaque.

- **Componentes (etapa 3, 2026-10-27):** ícones com `lucide-react-native` + `react-native-svg` (os mesmos do Figma) e bottom sheet com `@gorhom/bottom-sheet` (trocado pela folha nativa em 2026-10-28, ver Navegação). Nenhum dos dois acessa dados do usuário. Os componentes compartilhados ficam em `mobile/Pinny/src/components/`.
- **Ajustes de componentes pedidos pelo autor (2026-10-27):**
  - Coluna do quadro com **75% da largura da tela**, para a próxima aparecer pela borda; rolagem horizontal com encaixe por coluna.
  - Cartão **sem checkbox**. Enquanto pressionado, mostra a borda `borderSelected`; ao soltar, volta ao normal. O toque longo e a seleção em lote serão definidos na etapa 6.
  - Toggle com **48×25** (Figma: 44×28), bolinha de 19 e área de toque de 45pt.
  - Cartão aceita foto opcional (`thumbnail`, arquivo local ou `{ uri }`).
- **Bloco de destaque (`HighlightPanel`, 2026-12-04):** o ícone num quadradinho claro, o título e a frase, centralizados no fundo de um acento e lidos juntos pelo VoiceOver. Substituiu os blocos repetidos do estado vazio de "Meus modelos", da prévia do modelo e do `PermissionSheet` (REGRAS.md, regra 4), e é o estado vazio da Agenda.
- **Campo de texto (2026-11-02):** em foco, só a borda do campo e o ícone ficam em `primary` (sem a moldura em volta do componente).
- **Componentes da etapa 12 (2026-12-21):** `PageHeader` (topo das telas de Ajustes), `SettingsRow` (linha de Ajustes), `ToggleCard` (cartão com interruptor; o `CalendarSyncToggle` usa o `ToggleCard`) e a variante `danger` do `Button` (ação destrutiva).
- **Ajustes ao Figma (2026-12-22):** `PageHeader`, com botão de voltar, põe o subtítulo embaixo do título, alinhado à margem. `SettingsRow` com `isDanger` colore só o ícone em `alert`; o título segue na cor normal. Os botões "Abrir Ajustes" e "Cancelar" usam a variante `ghost` (sem fundo).
- **Skeleton das telas da etapa 14 (2026-12-22):** cada tela tem o próprio skeleton em `view/components/` (`FolderCardsSkeleton`, `TemplatesSkeleton`, `AgendaSkeleton`), montado sobre a base `src/components/Skeleton.tsx` e com as medidas do conteúdo dela.
- **Pendência aceita (2026-12-22):** a troca skeleton→lista usa `FadeIn`/`FadeOut` do Reanimated sem passar pelo `useReducedMotion`, como a tela da pasta já fazia. Fica assim por enquanto (decisão do autor).
