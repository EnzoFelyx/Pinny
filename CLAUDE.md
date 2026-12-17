# CLAUDE.md — Contexto do projeto

> Este arquivo reúne tudo o que já foi decidido sobre o aplicativo. Leia-o inteiro antes de qualquer tarefa.
> Sempre que uma decisão nova for tomada, atualize este arquivo.

## ⚠️ Regras de código obrigatórias

Antes de escrever, alterar ou revisar qualquer código, siga as regras do arquivo abaixo (MVVM, cores centralizadas, nada de cor hardcoded, zero duplicidade e boas práticas):

@REGRAS.md

---

## 1. Visão geral

App mobile de **organização pessoal no estilo quadro kanban** (parecido com o Trello), pensado como um **mural de post-its amigável**.

É o **projeto de portfólio** do autor, um desenvolvedor mobile focado em **React Native + TypeScript**. Por isso, o app precisa mostrar domínio de React Native **do básico ao avançado**, usando as principais tendências do mercado mobile.

### Diferencial principal

A **movimentação suave de cards**, dentro de uma coluna e entre colunas, com a mesma fluidez de um kanban no desktop. Animações e gestos são o coração do produto e devem ter qualidade alta (60fps, feedback tátil, sem travamentos).

### Tom do produto

- **Amigável, acolhedor e leve.** Nada corporativo ou frio.
- Linguagem próxima e gentil nos textos do app.
- Todo o texto da interface em **português do Brasil**.
- **"Apagar", não "Excluir" (decisão do autor, 2026-11-09):** em todo texto que o usuário vê, a ação destrutiva é "Apagar". Nos menus "…" e no menu de contexto, o item é só **"Apagar"** (sem o objeto: o menu já é do quadro, da pasta ou da coluna). Alertas: "Apagar o quadro "X"?" com o botão "Apagar"; avisos: "Quadro apagado"; desfazer ao chacoalhar: "Desfazer Apagar Quadro". No código, os nomes continuam `delete`. Nas decisões abaixo, "Excluir" aparece como registro histórico.
- **Termo "card":** no código (nomes, tipos, arquivos) usa-se `card`; em todo texto que o usuário vê, usa-se **"cartão"** (ex.: "Adicionar cartão", "Mover 2 cartões").

---

## 2. Nome do app: **Pinny** ✅

O nome do app é **Pinny** (decidido).

### Observações sobre o nome

- Já existe o **Pinny Notes**, um app open-source de sticky notes **só para Windows** (pequeno, cerca de 115 estrelas no GitHub). É da mesma categoria, então há algum risco de confusão.
- Também existem uma extensão do Firefox chamada Pinny (sem relação com notas) e o app "Piny" (cliente do Pinterest para Windows).
- Antes de publicar, **confira manualmente a disponibilidade na App Store e na Play Store**. Se houver conflito, variações possíveis: **Pinny Board**, **Pinny Notas**, **Pinni** ou **Pinnie**.

### No código

- Defina o nome em **um único lugar** (ex.: `app.json`/`app.config.ts` do Expo e uma constante no `src/i18n/pt-BR.ts`). Não espalhe "Pinny" escrito à mão em vários arquivos, para facilitar uma eventual troca.

---

## 3. Escopo da primeira versão (v1)

### ❌ Fora da v1 (decisão explícita)

- **Tema claro/escuro:** não haverá modo escuro nem alternância de tema. O app tem **apenas tema claro**.
- **Troca de cor das colunas:** todas as colunas têm a **mesma cor neutra**. Não há opção para personalizar a cor de uma coluna.
  - **Exceção (2026-10-28): pastas.** Ao criar uma pasta, o usuário escolhe o **ícone** e a **cor** (um dos 5 acentos). Feito na etapa 8 (2026-12-04): as folhas "Nova pasta" e "Personalizar pasta" têm a cor e o ícone (ver "Cor e ícone da pasta" na seção 9).
- **Pet/mascote:** o mascote que reage às interações fica para depois. Não implemente nada dele agora.

Também **não crie opções de tema ou cores na tela de Configurações**.

> Mesmo fora do escopo, vale manter as cores centralizadas em tokens (ver seção 4). Assim, tema escuro e cores customizáveis podem entrar no futuro sem refatoração grande.

### ✅ Dentro da v1

Todas as funcionalidades da seção 5 e as telas da seção 6.

---

## 4. Identidade visual

### Paleta

- **Uma única paleta pastel clara** usada no app inteiro.
- **Fundo:** off-white quente (creme bem suave).
- **Cores de apoio (acentos):** lavanda, menta, pêssego, azul-bebê e amarelo-manteiga. Usadas em etiquetas, botões e destaques.
- **Colunas:** todas com um mesmo tom pastel neutro e suave sobre o fundo.

#### Valores (extraídos do Figma em 2026-10-27) ✅

Lidos das camadas da biblioteca (node `3:46232`), com dois ajustes de contraste aprovados pelo autor (marcados com ⚠️). Vão para `src/theme/colors.ts` na etapa 2.

| Token (uso) | Hex | Observação |
|---|---|---|
| `background` (fundo creme) | `#FBF8F1` | |
| `surface` (cartões, inputs, bottom sheets) | `#FFFEFB` | |
| `columnBackground` | `#EFECE5` | |
| `border` (bordas decorativas, trilho da barra, botão desabilitado) | `#E8E2D8` | 1,28:1, só decorativo |
| `borderStrong` (borda de input, trilho do toggle desligado) | `#8B867E` | Não existe no Figma. Criado para passar 3:1: 3,06 a 3,58:1 |
| `textPrimary` | `#39352F` | 10,3 a 12,1:1 |
| `textSecondary` | `#6F6A62` | ⚠️ Figma usa `#827C73` (3,5 a 4,1:1, reprovado). Ajustado para 4,55 a 5,3:1 |
| `primary` (botão, FAB, toggle, checkbox, progresso) | `#776098` | Texto `surface` sobre ele: 5,32:1 |
| `onSecondary` (texto do botão secundário) | `#604A80` | 6,5:1 sobre `secondary` |
| `secondary` (fundo do botão secundário) | `#F2ECF7` | |
| `lavender` | `#EAE1F4` | Acento (etiquetas, seleção) |
| `mint` | `#DDEDE2` | Acento (etiquetas, prioridade baixa, concluído) |
| `peach` | `#F6DECE` | Acento (etiquetas, prioridade alta, atrasado) |
| `babyBlue` | `#DDEAF2` | Acento (etiquetas) |
| `butter` | `#F6EDBE` | Acento (etiquetas, prioridade média, prazo próximo) |
| `alert` (prioridade alta, prazo vencido) | `#9E4D42` | ⚠️ Figma usa `#A95246` (4,08:1 sobre pêssego, reprovado). Ajustado para 4,52:1 |
| `disabledBackground` (botão desabilitado) | `#EFECE5` | Igual ao Figma; texto `textDisabled` sobre ele: 4,55:1 |
| `inverseSurface` / `onInverseSurface` / `inverseAction` (snackbar) | `#39352F` / `#FFFEFB` / `#EAE1F4` | Não existe no Figma. Texto 12,1:1; ação 9,6:1 |
| `illustrationLine` (linhas do post-it do estado vazio) | `#8A622D` | |
| `lavenderInk` / `mintInk` / `peachInk` / `babyBlueInk` / `butterInk` (ícone e miniatura da pasta) | `#776098` / `#537360` / `#9E4D42` / `#4F6F86` / `#8A622D` | Versão escura de cada acento. `#537360` vem do Figma; `#4F6F86` foi criado. Todos ≥ 4,4:1 nas superfícies |

Sombras (cor base `rgb(81, 68, 53)`):

- Cartão parado: `0 4 6`, opacidade **0,05**.
- Cartão arrastado / elevado: `0 12 24`, opacidade **0,15**.

Texto sobre os acentos pastéis usa sempre `textPrimary` (9,4 a 10,3:1).

> ⚠️ **Atenção ao contraste:** tons pastéis costumam ter contraste baixo. Texto e ícones **nunca** devem ser pastéis sobre fundo pastel. O pastel fica no fundo e nas superfícies; textos usam tons escuros. Ver regra 14 da seção 12.

### Forma e espaçamento

- Cantos bem arredondados: **16 a 24px**.
- Sombras suaves e difusas.
- Bastante respiro entre os elementos.

### Tipografia

- Fonte do app: **Nunito** ✅ (sans-serif arredondada e amigável, licença SIL OFL).
- Títulos em peso **ExtraBold (800)**, como no Figma (decidido em 2026-10-27; substitui o "semibold" anterior).
- Pesos usados: Medium (500), Bold (700) e ExtraBold (800). Embutidos no binário pelo plugin `expo-font` (pacote `@expo-google-fonts/nunito`). Licença em `mobile/Pinny/assets/fonts/LICENSE-Nunito-OFL.txt`.
- Altura de linha: **1,35** em todos os textos.
- Escala (`src/theme/typography.ts`, vira as classes `text-<nome>`): `display` 26, `title` 22, `subtitle` 17, `card-title` 15, `label` 13 e `tag` 12 em ExtraBold; `body` 14 e `caption` 12 em Medium. Cada classe já define tamanho, altura de linha e fonte.
- **Tamanho mínimo: 12px.** O Figma usa 11px em etiquetas, chips e prazo; no app esses textos usam 12px.

### Ícones e ilustrações

- Ícones com **traço arredondado**.
- **Microilustrações** simples e fofas nos estados vazios.
  - Exemplo de texto: "Nenhum card aqui ainda, que tal criar o primeiro?"

### Cards

- Visual de **post-it levemente arredondado**.
- Ao ser arrastado, o card fica **levemente inclinado e elevado, com sombra maior**.

---

## 5. Funcionalidades

### 5.1 Quadro kanban

- **Colunas customizáveis:** criar, renomear (título editável) e excluir. Cada coluna mostra um contador de cards.
- **Muitos cartões por quadro**, com meta medível (decisão de 2026-11-03): fluido a 60fps até **~300 cartões por quadro** num aparelho intermediário e, com milhares (teste do quadro superlotado), sem travar nem fechar. O uso real de lembretes e rotina fica bem abaixo disso. Virtualização ficou para depois da v1 (seção 10).
- **Arrastar cards** dentro da mesma coluna e entre colunas, com animação fluida.
- **Reordenar colunas** com "hold & drop": segurar e arrastar.
- **Arraste em lote:** modo de seleção múltipla para mover vários cards juntos.
- Botão **"+ Adicionar coluna"** ao final das colunas.

### 5.2 Card completo

- Título e descrição.
- **Etiquetas coloridas** (as etiquetas podem ter cores; só as colunas é que não).
- **Prioridade:** baixa, média ou alta.
- **Data e horário**, com lembrete e notificação.
- **Checklist de subtarefas**, com barra de progresso.
- **Anexos de foto**, pela câmera ou pela galeria.
- Coluna/status atual.

### 5.3 Prazo visual

O post-it muda de aparência conforme o prazo:

1. **Normal:** aparência padrão.
2. **Prazo próximo:** borda ou selo de alerta suave.
3. **Vencido:** destaque discreto.

O visual deve continuar amigável. Nada de vermelho agressivo.

### 5.4 Pastas de quadros (kanban por pipeline)

- O usuário organiza **vários quadros kanban dentro de pastas**.
- Pastas e quadros têm **título editável**.

### 5.5 Templates

- **Templates prontos** de quadro. Exemplos: Estudos, Tarefas da semana, Projeto pessoal, Viagem.
- Opção de criar um **template personalizado**.

### 5.6 Calendário

- Visões **mensal e semanal**.
- Os cards aparecem como **mini post-its** nos dias correspondentes.
- **Sincronização com o calendário do celular** (toggle).

### 5.7 Agendamento por voz com IA

- O usuário fala, e a IA configura o card: **título, descrição, data/horário e coluna/status**.
- Fluxo da tela:
  1. Botão de microfone grande no centro, com animação de onda sonora.
  2. Transcrição da fala exibida abaixo.
  3. Prévia do card preenchida pela IA.
  4. Botões **"Confirmar"** e **"Editar"**.
- A IA nunca cria o card sozinha: o usuário sempre confirma antes.

### 5.8 Automações simples por coluna

Exemplos de regras:

- "Ao mover para **Concluído**, marcar todo o checklist."
- "Arquivar cards concluídos após **X dias**."

### 5.9 Desfazer ao chacoalhar (shake to undo)

Chacoalhar o celular desfaz a última ação (ex.: mover, excluir ou editar um card). Precisa haver um histórico de ações e uma confirmação visual amigável.

### 5.10 Widgets e Live Activities

- **Widget de tela inicial**, nos tamanhos pequeno e médio, mostrando os próximos cards.
- **Live Activity / Dynamic Island** (iOS) exibindo um card com prazo próximo.
- Mesmo estilo pastel do app.
- Exige código nativo (Swift para iOS, Kotlin para Android). O autor já tem experiência com integrações nativas e estuda as duas linguagens.

---

## 6. Telas

1. **Início / Pastas de quadros:** lista de pastas com prévia dos quadros. Botão flutuante "+" cria pasta ou quadro.
2. **Templates de quadro:** galeria de modelos prontos e opção "Criar template personalizado".
3. **Quadro kanban (tela principal):** colunas lado a lado com scroll horizontal. Inclui arrastar cards, reordenar colunas, seleção múltipla, estados de prazo e "+ Adicionar coluna".
4. **Detalhe do card:** bottom sheet ou tela cheia, com todos os campos da seção 5.2.
5. **Criar card:** formulário simples, com botão de microfone em destaque.
6. **Agendamento por voz com IA:** fluxo da seção 5.7.
7. **Calendário:** visões mensal e semanal, com toggle de sincronização.
8. **Automações da coluna:** configuração das regras da seção 5.8.
9. **Configurações:** notificações, sincronização do calendário e "Desfazer ao chacoalhar" (toggle). **Sem opções de tema ou cor.** Também inclui os itens de privacidade e transparência listados no resumo da seção 12.
10. **Extras:** widget de tela inicial e Live Activity.

As telas 3 (quadro) e 4 (detalhe do card) são as mais importantes e devem receber mais cuidado.

---

## 7. Biblioteca de componentes

O design prevê componentes reutilizáveis. Implemente-os como componentes React Native isolados e consistentes:

- Card (post-it)
- Coluna
- Etiqueta
- Chip de prioridade
- Botão primário e botão secundário
- Botão flutuante (FAB)
- Input
- Toggle
- Barra de progresso
- Bottom sheet

---

## 8. Design no Figma

✅ **As telas já estão prontas no Figma.** O Figma é a referência visual do app.

As telas foram geradas com a **IA do Figma**. O prompt usado (versão resumida, em inglês, até 2000 caracteres) foi este:

```
Design a friendly kanban-style mobile app (like Trello), 390×844 frames, iOS/Android. Tone: warm and light, like a tidy sticky-note board, never corporate.

Style:
- Single light pastel palette: warm cream background; lavender, mint, peach, baby blue and butter yellow accents.
- Light theme only. No dark mode or theme toggle.
- All columns share one neutral pastel color; no column color options.
- Rounded corners (16-24px), soft shadows, generous spacing.
- Rounded sans-serif font (Nunito/Quicksand), semibold headings, rounded icons, cute empty-state illustrations.
- UI text in Brazilian Portuguese. No mascot.

Screens:
1. Home: folders of boards with editable titles, "+" FAB.
2. Templates: ready-made boards + custom template option.
3. Kanban board: horizontal columns with editable titles and card count. Sticky-note cards with title, colored labels, priority, checklist progress, photo thumbnail, date. Show a card being dragged (tilted, lifted), column reordering, multi-select batch move, and deadline states (normal, due soon, overdue). "+ Add column" at the end.
4. Card details: description, labels, priority, date/time reminder, subtask checklist with progress bar, photo attachments, status.
5. Create card: simple form with a prominent mic button.
6. AI voice scheduling: big mic, sound wave, transcription, AI-filled card preview with Confirm/Edit.
7. Calendar: month/week views with cards as mini sticky notes; phone calendar sync toggle.
8. Column automations: e.g. "When moved to Done, check all items", "Archive done cards after X days".
9. Settings: notifications, calendar sync, shake to undo. No theme or color options.
10. Home screen widget (small/medium) and Live Activity for a card near its deadline.

Include a reusable component library: card, column, label, priority chip, buttons, FAB, input, toggle, progress bar, bottom sheet.
```

Em caso de conflito entre o Figma e este arquivo, pergunte ao autor antes de seguir.

- Arquivo: `wfGj6T0xiY95z4AQ8dP3zT`. A biblioteca de componentes está no node `3:46232` ("Biblioteca · Miolo").
- O nome **"Miolo"** que aparece no Figma foi inventado pela IA. **Ignore-o**: o app se chama Pinny.
- O Figma **não tem variáveis de cor**. Os valores foram lidos das camadas (ver seção 4).
- **Seções por etapa ("Pinny · 01" a "09"):** além das telas geradas pela IA do Figma, o arquivo tem seções com as telas de cada parte do app. Use a seção da etapa como referência visual antes de implementar.
- **Etapa 12 (Configurações e privacidade): seção "Pinny · 07 · Ajustes"**, node `207:85`. Telas: "Ajustes · Preferências e dados" (`207:2412`), "Notificações" (`207:86`), "Sobre o Pinny" (`207:89`), "Privacidade" (`207:92`), "Termos" (`207:95`), "Licenças" (`207:98`), "Exportar dados" (`207:101`), "Apagar dados · Confirmação" (`207:104`) e "Apagar dados · Sucesso" (`207:107`). A tela de primeira abertura com o nome da saudação está nos frames "Primeiro acesso · Empty name" (`76:3477`) e "Primeiro acesso · Name entered" (`76:3636`). Sem opção de tema ou cor, mesmo que o Figma mostre (ver seção 3).

---

## 9. Stack técnica

### Decidido

- **React Native + TypeScript.**
- **Expo com dev client** (por causa dos módulos nativos: widgets, Live Activities etc.). Não usar React Native CLI puro nem Expo Go.
- **Arquitetura MVVM**, com cores centralizadas e reutilização de componentes. Detalhes no `REGRAS.md`.
- **Fonte:** Nunito.
- **Bibliotecas:** serão escolhidas e instaladas **conforme a necessidade de cada etapa**, não todas de uma vez. Não instale bibliotecas antecipadamente. Ao chegar numa etapa que precise de uma, proponha a opção e confirme com o autor antes de instalar.
- **iOS first (2026-10-27):** o desenvolvimento e os testes manuais são feitos só no iOS por enquanto. O Android volta quando o autor pedir; até lá, não gere a pasta `android/` nem teste nele.
- **Testes automatizados (2026-11-16, substitui o "adiados" de 2026-10-27):** Jest (`jest-expo`) + `@testing-library/react-native`, com `npm test` e `npm run test:coverage` em `mobile/Pinny`. Toda funcionalidade nova entra com teste do que for regra (Model), repositório, hook ou componente compartilhado.
  - **Onde ficam:** cada teste ao lado do arquivo testado (`x.test.ts`). Helpers em `src/test/`: `factories.ts` (cartão, coluna, quadro e etiqueta de exemplo), `testDatabase.ts`, `testRepositories.ts` (`createTestRepositories`, `seedBoard`, `seedCards`), `nativeMocks.ts` e `contrast.ts`.
  - **Banco com SQL de verdade:** os repositórios são testados num SQLite em memória (`better-sqlite3` + as migrações reais de `src/db/migrations`), passando o banco à fábrica (`createCardRepository(database)`). Sem mock do banco. O `@/db/client` é trocado por esse banco em memória no Jest.
  - **Mocks nativos num lugar só** (`src/test/nativeMocks.ts`): `expo-crypto`, o banco, a área segura, `expo-file-system` (pasta de documentos de mentira), o aviso de mudança do banco (`@/db/changes`), o `expo-router` (`router.back`, `useFocusEffect` e `usePreventRemove` viram `jest.fn()`), o acelerômetro e o módulo do chacoalhar (sem chacoalhar, o aviso de desfazer sempre traz o botão "Desfazer") e a câmera/galeria (`expo-image-picker`, `expo-image-manipulator`); o Reanimated roda em JavaScript (`jest.resolver.js`, que junta o resolver do preset do Expo com o do Reanimated). Módulo nativo novo que não rode no Jest ganha o mock ali.
  - **Testes de ViewModel (2026-11-22):** `renderHook` sobre os repositórios de verdade, no banco do app (o `db` de `@/db/client`, em memória no Jest): semeie com `createTestRepositories(db)`. O SQLite em memória não avisa as telas, então, depois de mudar o banco por fora, chame `emitDataChange()` (`src/test/dataChanges.ts`) para a tela recarregar. Espere a carga com `waitFor`. Serviço externo (ex.: `photoService`) e `openRoute` são trocados no próprio arquivo de teste com `jest.mock`. Feitos: os ViewModels das telas do cartão (detalhe, etiquetas, nova etiqueta, data e horário, fotos, foto, câmera) e da folha "Cartão arquivado".
  - **Estado global limpo entre testes** (`jest.setup.ts`): `historyStore.clear()` e `snackbarStore.hide()`.
  - **Contraste:** `src/theme/colors.test.ts` confere o WCAG AA de cada par texto/fundo (4,5:1) e ícone/borda (3:1). Token novo de texto entra na lista de pares.
  - **Estilo:** Arrange-Act-Assert, nomes de teste em inglês dizendo o comportamento, busca por role, label ou texto (nunca `testID`), datas no fuso `America/Sao_Paulo` (fixado no `jest.config.js`).
  - **Cobertura (referência, não meta rígida):** ~70% em domínio e dados; em 2026-11-16, os `model/` estão entre 91% e 100%. Em 2026-11-22, os ViewModels do cartão ficaram entre 78% e 100% (o que falta são os `catch` de erro); os do quadro e as Views ainda não têm testes (etapa 14). Não escrever teste só para subir o número.
  - **CI:** `.github/workflows/ci.yml` roda lint, typecheck e testes com cobertura em todo PR para a `main` e em push na `main` (Node do `.nvmrc`, `npm ci`, relatório de cobertura como artifact). O `tsconfig.json` carrega `expo/types`, `jest` e `node` em `types`, para o typecheck não depender do `expo-env.d.ts` (fora do git).
  - **Pre-commit (Husky):** continua adiado.
- **Componentes (etapa 3, 2026-10-27):** ícones com `lucide-react-native` + `react-native-svg` (os mesmos do Figma) e bottom sheet com `@gorhom/bottom-sheet` (trocado pela folha nativa em 2026-10-28, ver Navegação). Nenhum dos dois acessa dados do usuário. Os componentes compartilhados ficam em `mobile/Pinny/src/components/`.
- **Ajustes de componentes pedidos pelo autor (2026-10-27):**
  - Coluna do quadro com **75% da largura da tela**, para a próxima aparecer pela borda; rolagem horizontal com encaixe por coluna.
  - Cartão **sem checkbox**. Enquanto pressionado, mostra a borda `borderSelected`; ao soltar, volta ao normal. O toque longo e a seleção em lote serão definidos na etapa 6.
  - Toggle com **48×25** (Figma: 44×28), bolinha de 19 e área de toque de 45pt.
  - Cartão aceita foto opcional (`thumbnail`, arquivo local ou `{ uri }`).
- **Dados local-first (etapa 4, 2026-10-28):** `expo-sqlite` + **Drizzle ORM** (migrações em `src/db/migrations`, geradas com `npm run db:generate`) + **Zod** via `drizzle-zod`. As tabelas em `src/db/schema.ts` são a fonte única: os schemas Zod e os tipos derivam delas. IDs com `expo-crypto` (`randomUUID`). Datas em ISO 8601 UTC.
  - **Ordenação por posição decimal:** mover um item grava só ele, com o ponto médio entre `previousId` e `nextId`; a lista é renumerada só quando o vão fica pequeno demais (`src/utils/position.ts`). Vale para pastas, quadros, colunas, cartões e checklist.
  - **Repositórios** atrás de interfaces em `features/<feature>/model/`; toda leitura passa pelo Zod (`parseRows`).
  - **Histórico de ações** em `features/history/model/actionHistory.ts`: pilha imutável de até `HISTORY_LIMIT` (20) entradas, cada uma com a operação que desfaz a ação.
- **Navegação (etapa 5, 2026-10-28):** Expo Router com **Native Tabs** (`expo-router/native-tabs`): tab bar nativa, com o **Liquid Glass** do iOS 26. Abas: Início, Modelos, Agenda e Ajustes, com ícones SF Symbols.
  - **Ícones das abas = os do Figma (Lucide), exceto Início**, que usa cartões empilhados no estilo do SF Symbol `rectangle.stack` (desenhado em SVG para seguir as mesmas cores). No iOS, os SVGs de `mobile/Pinny/assets/images/tabs/` entram no `Images.xcassets` como **vetor** via config plugin (`mobile/Pinny/plugins/withTabBarIcons.js`, roda a cada prebuild); no Android, usam os PNGs 1x/2x/3x gerados do mesmo SVG. Para trocar um ícone: substitua o SVG, gere os PNGs e rode `npx expo prebuild --clean`.
  - **Sem rótulos visíveis e ícones de 26pt**, decisão do autor em 2026-10-28: o Liquid Glass do iOS 26 ignora a cor de texto dos itens não focados. Cada aba tem `accessibilityLabel` para o VoiceOver.
  - Ícones: não focado = contorno em `textSecondary` (`#6F6A62`; o `#827C73` do Figma ficava apagado no vidro); focado = **versão preenchida** em `onSecondary` (`tab-x-active.svg`, com detalhes vazados em `surface`), para a aba ativa não depender só de cor. No iOS, os ícones são gerados **já coloridos** em modo `original` (`plugins/tabBarColors.js`, exceção `COR-HARDCODED`), porque o vidro ignora a cor de ícones `template`.
  - **Busca na aba separada (2026-10-28):** o círculo de vidro ao lado da barra é a aba `search` (`role="search"`, iOS 26.1+), com a barra de busca nativa (`Stack.SearchBar` em `(tabs)/search/`). Busca pastas e quadros sem diferenciar acentos. Sem nada digitado, a dica "Digite o nome de uma pasta ou de um quadro para encontrá-lo." fica no meio da metade de cima da tela, a 1/4 do topo (decisão do autor, 2026-12-04). Em iOS mais antigo, aparece como mais um item da barra. A Início não tem mais campo de busca.
  - **"+" no topo da Início (2026-10-28):** no lugar do avatar com as iniciais, um botão redondo de **40pt** (padrão de todos os botões de vidro do app desde 2026-11-03; antes 45pt e, até 2026-10-30, 50pt), com ícone de 20 e área de toque de 44pt completada por fora (`hitSlop`) com Liquid Glass (`GlassIconButton`, `expo-glass-effect`; sem a expansão do vidro ao toque, só escurece) abre a folha "Nova pasta". Sem Liquid Glass, vira uma superfície clara com borda.
  - **Folhas nativas do iOS (2026-10-28):** o `@gorhom/bottom-sheet` não abria dentro da navegação nativa e foi removido. Cada folha é uma rota do `Stack` raiz com `presentation: 'formSheet'` e altura pelo conteúdo (`sheetScreenOptions` em `app/_layout.tsx`), com o conteúdo em `SheetLayout`. Ex.: `/folder/new` e `/folder/[folderId]/rename`. O puxador, o arraste e o teclado são do sistema. **Folha com lista longa (2026-11-08):** o "Mover quadro" usa `scrollableSheetScreenOptions`: abre na altura do conteúdo, entre 40% e 60% da tela, e expande para a tela toda ao puxar (`useSheetFitDetent`, em `src/hooks`, mede título, lista e rodapé e troca as paradas para `[conteúdo, 1]`). As outras folhas (`SheetLayout` sem `footer`) também são medidas, mas ficam com uma parada só, a altura exata do conteúdo: não expandem e, com o teclado, só sobem junto com ele. As folhas de nome (`NameSheet`) deixam 32pt (~100px no print do iPhone) entre o último item e a borda de baixo (`bottomSpace="roomy"`, decisão do autor, 2026-11-09). Atenção: o autor mede espaçamentos às vezes em pixels do print (3x); confirmar a unidade quando o valor parecer grande. No `SheetLayout` com `footer`, o título e a lista ficam num contêiner só deles com `collapsable={false}` (a folha do react-native-screens exige no máximo 2 filhos junto da lista; sem isso a lista ficava por cima do título), e o rodapé (aviso e botão) tem fundo `surface`, linha fina em cima 20 de espaço em cima e embaixo do botão (`py-5`, decisão do autor).
  - Telas por cima das abas usam o `Stack` raiz com só o botão de voltar. **Exceção: o quadro (2026-10-30)** esconde a barra nativa e desenha o próprio topo (`BoardHeader`), com voltar, título e "…" na mesma linha, como no Figma, usando o `GlassIconButton`. O gesto de voltar pela borda continua do sistema.
  - **Trava global de navegação (2026-11-14, pedido do autor):** toda tela ou folha abre por `openRoute` (`src/navigation/openRoute.ts`), **nunca `router.push` direto**. Depois de abrir algo, outro "abrir" é ignorado por `NAVIGATION_LOCK_MS` (600 ms, a animação de entrada), e uma rota que já está na frente com os mesmos parâmetros não abre de novo (o layout raiz registra a leitura da rota da frente, `useNavigationContainerRef`). Assim, toque duplo ou toques rápidos em dois botões não empilham folhas. `router.back` e `router.replace` não passam pela trava.
  - A galeria de componentes saiu da rota inicial: agora fica em `/dev/gallery`, aberta por Ajustes **só em `__DEV__`**.
  - As telas recarregam sozinhas quando o banco muda (`src/db/changes.ts`, ouvinte do `expo-sqlite`).
- **Arraste do quadro (etapa 6.1, 2026-10-29):** `react-native-gesture-handler` 3 (API `usePanGesture`, com `activateAfterLongPress`) + `react-native-reanimated` 4 + `expo-haptics`.
  - Cartões em **posição absoluta** dentro de cada coluna. A ordem visual (`order`) e as alturas medidas (`heights`) ficam em shared values. Os topos (`offsets`) são calculados uma vez por mudança, com as funções puras de `features/board/model/reorder.ts`.
  - O gesto e a rolagem automática (`useFrameCallback` + `scrollTo`) rodam na **UI thread** (`useSortableColumn`). O React só recebe a intenção final (`moveCard(columnId, cardId, toIndex)`), que grava só o cartão movido (posição decimal) e entra no histórico para o "Desfazer".
  - Shared values com `.get()`/`.set()`, por causa do React Compiler.
  - **Camada de arraste (2026-10-29):** ao levantar, o cartão é desenhado num "fantasma" por cima da tela do quadro (`DragOverlay` + `useBoardDrag`, antes `useDragOverlay`), acima dos cabeçalhos fixos e sem o corte da coluna. O original fica na coluna, invisível, com o gesto e as vagas. A posição vem de `measure` da lista da coluna, na UI thread. **Ao soltar**, a cópia some e o cartão da lista assume do mesmo ponto, ainda girado, e assenta com a mola dentro da própria lista, para o quique acompanhar a rolagem. Isso prepara o arraste entre colunas (6.2).
  - **Entre colunas (etapa 6.2, 2026-10-30):** o fantasma segue o dedo nos dois eixos. O `useBoardDrag` guarda, na UI thread, o cartão, a coluna de origem e a coluna sob o dedo (`columnIndexAt`, conta pura com a rolagem do quadro). Cada coluna põe o cartão na própria ordem quando fica sob o dedo e o tira quando ele sai: a de origem fecha o espaço e a de destino abre a vaga preenchida (decisão do autor: sempre com "Solte para reorganizar", sem a seta do Figma). Com o dedo perto da borda da tela, o quadro rola sozinho para os lados e encaixa na coluna mais próxima ao soltar. Soltar em outra coluna (2026-10-30, corrigido): o fantasma para onde está e, assim que o cartão aparece na coluna de destino, ele assume desse ponto e assenta com a mola dentro da própria lista (`takeOver`), para o quique acompanhar a rolagem, igual à mesma coluna. Antes o fantasma voava na camada e ficava preso na tela se o quadro rolasse durante o voo. As alturas medidas ficam num mapa único do quadro. O gesto continua no cartão de origem até soltar.
  - **Organização dos arquivos do arraste (refatoração de 2026-11-02, nenhum acima de ~200 linhas):** `useBoardDrag` (segurar, mover, soltar, troca de coluna) usa `useDragValues` (shared values), `useBoardScroll` (rolagem lateral, encaixe e foco na coluna) e `useDragSettle` (quique pelo fantasma); a interface fica em `boardDrag.types.ts`. Cada coluna: `useSortableColumn` (ordem e vaga), `useColumnAutoScroll` (rolagem vertical e acompanhamento do quique), `ColumnFooterArea` (estado vazio de tamanho fixo) e `sortableColumn.types.ts`. O cartão usa `useCardAccessibilityActions`. A tela passa às colunas os objetos `cardActions`, `columnActions` e `haptics` (`boardActions.ts`). No modelo, `cardSnapshots.ts` tira, grava e copia retratos de cartões (desfazer e duplicar).
  - Movimento gravado por `moveCardWithHistory` (`features/board/model/cardMove.ts`), usado pelo arraste e pela folha "Mover para...": grava só o cartão e registra no histórico a coluna e a posição de antes.
  - **Alternativas sem gesto (regra 15):** ações do VoiceOver no cartão: "Mover para cima/baixo", "Mover para a coluna anterior/próxima" (vai para o topo e anuncia "Movido para X, posição 1 de N") e "Mover para…", que abre a folha nativa `/card/[cardId]/move` (só a coluna: o cartão entra no topo dela; a escolha "No início"/"No fim" saiu por decisão do autor, 2026-11-14). Na etapa 7, o menu do cartão abre a mesma folha.
  - Visual do Figma "Quadro · Arrastar cartão": rotação -5° (anti-horário), escala 1,03, sombra `lifted` e espaço tracejado com "Solte para reorganizar" (`dropZoneBorder`; fundo vazio na coluna de origem, `dropZoneTargetBackground` em outra coluna). Com "Reduzir movimento", sem rotação, escala nem mola.
  - Referência usada: o kanban antigo do autor (Vendd), reescrito com melhorias (cálculo por coluna em vez de ordenar o quadro inteiro a cada quadro de animação, rolagem automática na UI thread, acessibilidade).
- **Organização da tela do quadro (refatoração da etapa 6R, 2026-11-13):** o `useBoardViewModel` só junta as partes: `useBoardData` (carga, recarga e pedido de foco da coluna nova), `useCardActions` (mover, mover para a coluna vizinha, "Mover para…" e criar), `useBoardSelection` (modo "Selecionar", ações da barra e arraste em lote), `useColumnActions` (com o apagar em `useDeleteColumn`, que já devolve o alerta pronto) e os hooks de filtro, busca e menu. O `BoardScreen` usa `BoardScreenHeader`, `BoardColumnList`, `BoardSelectionToolbar`, `useBoardConfirms`, `useBoardFocus` e `useStagedColumns`. No histórico, `actionHistory.ts` tem só os tipos e a pilha; aplicar uma operação fica em `applyUndo.ts`. A vaga do arraste com filtro (`toFullIndex`) está em `reorder.ts`. `useBoardDrag`, `SortableCard` e `useSortableColumn` ficaram como estão de propósito (caminho quente).
- **Criar coluna (etapa 6.3, 2026-11-02):** uma coluna "fantasma" no fim do quadro (`AddColumnButton`, Figma "Ghost column"): borda tracejada `addColumnBorder` (primary a 55%, decorativa), "+" num círculo `columnBackground` e a legenda "Toque para adicionar / uma nova coluna" (decisão do autor, no lugar do "Add column"). Tem a altura de uma coluna vazia: o conteúdo dela fica desenhado invisível por dentro. Abre a folha nativa `/column/new?boardId=` (`NameSheet`, o mesmo componente das folhas de pasta). A coluna entra no fim, vai para o histórico ("Nova Coluna": desfazer apaga, refazer recria com o mesmo id) e o quadro rola até ela (`focusColumn`), como ao soltar um cartão em outra coluna. Também foi decidido um atalho "Nova coluna" no "…" do topo do quadro (ainda não feito).
- **Menu da coluna (etapa 6.3, 2026-11-02):** o "…" da coluna abre o menu suspenso nativo do iOS (`ColumnMenu`, `Menu`/`Button` do `@expo/ui/swift-ui`, instalado com aprovação do autor; precisa de rebuild), com ícones SF Symbols: Adicionar cartão (`plus`), Mover para trás/frente (`arrow.left`/`arrow.right`, somem nas pontas), Duplicar (`plus.square.on.square`) e Excluir coluna (`trash`, vermelho, papel destrutivo). Mover troca com a vizinha, entra no histórico ("Movimento de Coluna", desfazer volta à posição exata) e o quadro acompanha a coluna; é também a alternativa sem gesto da 6.4. Duplicar cria "Nome (cópia)" logo depois, com cópias dos cartões ativos, etiquetas e checklist (anexos não vão junto), e desfazer apaga a cópia. Excluir abre o mesmo alerta do puxar para excluir.
- **Renomear coluna (etapa 6.3, 2026-11-02):** direto no título (`ColumnTitle`), sem folha e fora do "…" (decisão do autor). Tocar no lápis ou no nome vira campo com o texto selecionado; o lápis e a borda ficam em `primary`. "OK" ou tocar fora salva (só no blur, para não salvar duas vezes) e nome vazio volta ao anterior. Enquanto edita, a coluna não rola (sem "puxar para excluir") e os cartões não arrastam. Entra no histórico ("Renomeação de Coluna"). VoiceOver: o título tem a dica e a ação "Renomear coluna".
- **Atalho: soltar o cartão na coluna "Adicionar coluna" (2026-11-02):** ela vira um destino a mais depois da última coluna (`ADD_COLUMN_SLOT`). Com o cartão por cima, acende como a vaga de destino (tracejado `dropZoneBorder`, fundo `dropZoneTargetBackground`) e a legenda vira "Solte para criar uma coluna com este cartão". Soltar devolve o cartão à vaga de antes e abre a folha "Nova coluna" com o aviso "O cartão "X" vai para a coluna nova." (`/column/new?boardId=&cardId=`). Criar leva o cartão para a coluna nova; fechar a folha deixa tudo como estava. No histórico é uma ação só (operação `sequence`): desfazer devolve o cartão e apaga a coluna.
- **Skeleton loading (etapa 6.4, 2026-11-02):** base reutilizável em `src/components/Skeleton.tsx` (`SkeletonGroup` + `SkeletonBar`), no estilo do YouTube: só as barras animam, com uma faixa de brilho (`skeletonHighlight`, gradiente do `react-native-svg`) que atravessa a tela em velocidade constante, contínua entre as barras (cada uma mede a própria posição na tela). Parado com "Reduzir movimento". Só um grupo por tela tem `accessibilityLabel` ("Carregando o quadro"). No quadro: barras no título, 2 pílulas nos filtros e 2 colunas com 4 e 3 cartões, sem tempo mínimo (`skeleton.minDurationMs` = 0, decisão do autor). Transição cruzada com `FadeOut`/`FadeIn` (250 ms) e montagem em duas etapas (2 primeiras colunas, depois o resto) para não travar. Em toda tela nova que carrega dados, perguntar se ela terá skeleton.
- **Performance do quadro (etapa 6.4, 2026-11-02):** medido com o quadro "superlotado" de Ajustes (só em `__DEV__`). Regras que ficaram:
  - O objeto `drag` repassado às colunas e aos cartões tem identidade fixa: estado do React (ex.: `activeCardId`) fica fora dele, e as ações do ViewModel passam por `useBoardActions` (`useStableCallback`, em `src/hooks`). **Essa identidade depende do React Compiler (descoberto em 2026-11-11):** `drag`, `columnDrag` e o `column` de cada coluna são literais montados a cada render; o compiler só os reaproveita quando todas as dependências são estáveis. Duas coisas quebram isso em silêncio e redesenham os 400 cartões a cada render do quadro: (1) um callback do ViewModel entrando no `drag` sem `useStableCallback` (era o caso de `dropOnNewColumn`, `startBatchDrag` e `endBatchDrag`; `dropOnNewColumn` é recriado a cada seleção, então cada toque no modo "Selecionar" recriava o `drag`); (2) um **bailout** do compiler no arquivo: `SortableColumn` lia `columnLift.frameRef` e `sortable.listRef` no JSX ("Cannot access refs during render"; agora os hooks devolvem os refs soltos e o JSX recebe o identificador), e `useColumnReorder` tinha um `eslint-disable` de `exhaustive-deps`, e o compiler pula hooks com regra desligada (o retorno dele é espalhado no `columnDrag`, que mudava em todo render). **Regras:** nunca desligar regra do ESLint em arquivo do quadro; nunca ler `obj.algoRef` no JSX; todo callback do ViewModel que entre no `drag` passa pelo `useBoardActions`. **Ferramentas:** `npm run compiler:check -- <arquivos>` (em `scripts/reactCompilerCheck.js`) compila com o compiler e lista bailouts e quantos valores foram memoizados; em dev, `useIdentityWarning` (em `src/hooks`) avisa no console se `drag` ou `columnDrag` mudarem de identidade.
  - **Worklets de mapper (`useAnimatedStyle`, `useDerivedValue`, preparo do `useAnimatedReaction`) nunca capturam o objeto `drag` ou `column` inteiro**: desestruture só os shared values lidos. O Reanimated torna dependência todo shared value dentro do objeto capturado, e o mapper rodaria a cada quadro do arraste em todos os cartões.
  - A recarga do banco reaproveita os itens que não mudaram (`toColumnItems`) e junta os avisos do banco numa carga só; as alturas entram em lote (`useHeightBatch`); as colunas montam uma por quadro depois das 2 primeiras.
  - **Seleção na UI thread (2026-11-11):** no quadro 40×10, entrar no modo "Selecionar" travava mesmo em Release, porque os 400 cartões eram redesenhados pelo React (o `Set` dos marcados descia como prop, cada cartão trocava `isSelected`, `onPress` e `isDragEnabled`, e cada gesto de arraste era reconfigurado no nativo). Agora os marcados vão para a UI thread (`useSelectionValues`: `marked`, um mapa de ids ou null fora do modo, e `isCheckHidden` para o arraste em lote), com identidade fixa. Cada cartão desenha o fundo lavanda com a borda roxa e a bolinha em camadas animadas sempre montadas (`CardSelectionLayers`, nos espaços `background` e `overlay` do `Card`), decide na UI thread, no `onActivate` do gesto, se o cartão pode arrastar (lê `marked`; o `enabled` fica fixo: um shared value no `enabled` faz o RNGH chamar `updateGestureHandlerConfig` nativo em cada cartão a cada mudança, 400 chamadas ao entrar e sair do modo, e uma prop boolean redesenharia todos os cartões; segurar um cartão não marcado só não faz nada) e tem o `onPress` fixo (fora do modo, o `toggle` não faz nada). A coluna recebe só `isSelecting` e `hasSelected` (`selectedColumnIds` no ViewModel): marcar um cartão redesenha só o cabeçalho da coluna dele. Com o leitor de tela ligado (`useScreenReaderEnabled`), os marcados também descem pelo React (`accessibilitySelected` do `Card`), para o VoiceOver ler o cartão como caixa de seleção.
  - Virtualização dos cartões e das colunas: fora da v1 (seção 10).
- **Reordenar colunas: coluna levantada (etapa 6.4, 2026-11-09):** segurar o cabeçalho da coluna (`DRAG_ACTIVATION_MS`, pan com `activateAfterLongPress`, desligado enquanto o título é editado) levanta a coluna como no Figma "Quadro · Reordenar colunas" (node `3:45250`; os botões "Concluir organização" e a legenda com setas não entram). Como o cartão, a coluna vai para uma **camada por cima de tudo** (`ColumnDragOverlay`, na mesma origem do `DragOverlay`): uma cópia com o cabeçalho e **só os 4 primeiros cartões** (`columnLift.visibleCards`), girada `columnLift.rotationDeg` (-3°), com borda `primary` de 2 e a sombra `lifted`, que segue o dedo **nos dois eixos**; a original fica invisível no lugar. Com o dedo perto da borda, o quadro rola sozinho na horizontal (mesma rolagem automática do cartão, `isColumnHolding` no `useBoardScroll`); sem rolagem automática vertical (decisão do autor). Soltar faz a cópia voltar com a mola e a original reaparecer; com "Reduzir movimento", sem giro nem mola. **Vaga (2026-11-09):** a coluna sob o dedo vira a vaga (`useColumnSlot`, com a rolagem do quadro); as colunas entre a origem e a vaga deslizam uma posição (`ColumnSlot`, no ritmo dos cartões) e, no lugar onde a coluna vai cair, aparece o tracejado `dropZoneBorder` com "Solte para reorganizar" do tamanho da parte visível da coluna (fundo vazio na origem, `dropZoneTargetBackground` em outro lugar), como a vaga do cartão. **Soltar (2026-11-09):** como o `takeOver` do cartão, ao soltar a cópia some e **a coluna verdadeira assume** do mesmo ponto (deslocamento e giro em `handoff*`, no `ColumnSlot`) e assenta no lugar com a mola quase sem quique (`columnLift.spring`), dentro do quadro: acompanha a rolagem e já pode ser rolada e tocada durante a animação (decisão do autor). Numa vaga nova, o JS grava a ordem já ao soltar (`moveColumnTo`: atualização otimista, posição decimal só da coluna, histórico "Movimento de Coluna" e aviso "Coluna movida"), o quadro encaixa na vaga (`snapToIndex`) e a troca para a coluna verdadeira espera a nova ordem ser desenhada (`markColumnOrderCommitted`, num `useLayoutEffect` da tela). Na mesma vaga, a troca é imediata. A vaga tracejada some ao soltar. O deslocamento de cada coluna é calculado a partir de onde o React a desenha (`index`), e vira zero sozinho com a nova ordem. Estado em `useColumnDrag` (dentro do `useBoardDrag`), vaga e soltar em `useColumnReorder`, gesto em `useColumnLift`.
- **Menu e título do quadro (etapa 6.4, 2026-11-03):** o "…" do topo abre o menu nativo (`BoardMenu`, `@expo/ui`), em três grupos: Buscar lembrete (lupa; substituiu o "Filtrar…", que foi para a linha de filtros abaixo do título), Selecionar, Nova coluna · Renomear, Duplicar, Mover · Excluir quadro (vermelho). Em 2026-11-09 o autor encurtou os nomes do grupo do meio (antes "Renomear quadro", "Duplicar quadro" e "Mover para outra pasta"): estão no mesmo grupo, então fica subentendido que agem sobre o quadro; o destino do "Mover" fica no ícone de pasta e no título da folha. Nos textos abaixo, os nomes antigos continuam como referência histórica. Funcionam "Renomear quadro", "Nova coluna" (abre a mesma folha da coluna "Adicionar coluna") e "Excluir quadro" (2026-11-08: o mesmo alerta e desfazer da tela da pasta; ao confirmar, volta para a tela anterior antes de apagar, `onConfirmed` do `useDeleteBoard`, que foi para `features/board/viewmodel`), "Duplicar quadro" (2026-11-08: "Nome (cópia)" logo depois do original na mesma pasta, sem fixar, com cópias das etiquetas, das colunas e dos cartões ativos com checklist, sem anexos, `duplicateBoard`; a cópia abre no lugar do quadro atual, com `router.replace`, para o voltar levar à tela de antes (decisão do autor); desfazer apaga a cópia) e "Mover quadro" (2026-11-08: folha nativa `/board/[boardId]/move` com as pastas, a atual marcada; o quadro vai para o fim da pasta escolhida; fixado, chega fixado se a pasta tiver vaga, senão a folha avisa e ele chega sem fixar; entra no histórico, "Movimento de Quadro", e desfazer volta à pasta, à posição e à fixação de antes, `moveBoardToFolder`/`restoreBoardPlace`). As ações do quadro em si ficam em `useBoardMenuActions`. A rota do quadro virou `board/[boardId]/index`. "Reorganizar colunas" saiu do menu (decisão do autor, 2026-11-09): as colunas são reordenadas segurando o cabeçalho, e "Mover para trás/frente" no menu da coluna é a alternativa sem gesto. O título do quadro usa `text-header-title` (20) e é renomeado ali mesmo, como o da coluna (`useInlineRename`, em `src/hooks`, compartilhado pelos dois): tocar no nome ou "Renomear quadro" no menu (o campo não tem fundo, só uma linha roxa clara embaixo (`inlineEditBorder`, primary a 55%), e fica no lugar exato do título; decisão do autor, 2026-11-08); entra no histórico ("Renomeação de Quadro").
- **Filtro do quadro (etapa 6.4, 2026-11-03):** modal centralizado "Filtrar" (prazo, prioridade, etiquetas, concluídos, checklist pendente; entre categorias "e", dentro de uma "ou") e a linha abaixo do título (atalhos Hoje, Atrasados e Alta + "Filtros"; com filtro, um chip removível por filtro e "Limpar"). Decisões do autor:
  - **Todas as colunas aparecem sempre**; só os cartões que não passam somem. Coluna esvaziada pelo filtro mostra "Nenhum cartão com esses filtros." O contador da coluna mostra só os visíveis; o subtítulo vira "Pasta / 3 de 8 cartões".
  - **O arraste continua com filtro ligado (abordagem A):** a vaga é contada entre os visíveis e vira posição na coluna completa logo depois do vizinho visível de cima (ou antes do primeiro visível), com os escondidos mantendo a ordem (`toFullIndex`, `useVisibleCards`).
  - Cartão novo escondido pelo filtro mostra o snackbar "Cartão criado, mas escondido pelos filtros".
  - O filtro vale só enquanto o quadro está aberto (não é salvo).
  - **Performance:** cartões escondidos pelo filtro continuam montados, com `display: none` (`cards` = todos, `visibleCards` = os que passam): ligar e limpar o filtro não cria nem destrói views. A troca roda como transição do React (`useTransition` no `useBoardFilter`) e, se passar de `skeleton.filterDelayMs` (150 ms), o skeleton aparece por cima das colunas (`FilterSkeletonOverlay`, atraso na animação de entrada, sem timer no React).
- **Buscar lembrete (2026-11-10):** "Buscar" no "…" do quadro (só "Buscar", decisão do autor; o campo continua com "Buscar lembrete" de placeholder) troca o título e o subtítulo por um campo em pílula de Liquid Glass (`GlassSearchField`, em `src/components`, 44 de altura (2 a mais em cima e embaixo que os botões de 40, decisão do autor), já com o teclado aberto; entra no `titleReplacement` do `ScreenHeader`), do voltar até a borda direita: o "…" some e **o voltar fecha a busca** e limpa o texto, sem sair do quadro (decisão do autor, 2026-11-10; antes havia um "X" no lugar do "…"). No VoiceOver, o voltar vira "Fechar a busca" (`backAccessibilityLabel` do `ScreenHeader`). A cada letra, os cartões sem o termo no título ou na descrição somem (sem diferenciar acentos, `normalizeForSearch`; `matchesSearch` em `cardFilter.ts`, junto com o filtro, os dois valendo ao mesmo tempo), pela mesma mecânica do filtro (escondidos com `display: none`, colunas sempre visíveis; coluna sem resultado mostra "Nenhum cartão com essa busca."). A busca roda com `useDeferredValue` (`useBoardSearch`) para a digitação não travar. **Um resultado só no quadro todo:** o quadro rola até a coluna dele (`focusColumn`), de novo a cada vez que o resultado único muda; com dois ou mais, ou nenhum, o quadro fica onde está (decisões do autor). Rolar o quadro esconde o teclado. O VoiceOver anuncia "N cartões encontrados". Vale só enquanto a busca está aberta. **Marca-texto (2026-11-10, pedido do autor, como o destaque da busca do Google):** enquanto digita, o trecho do título que bate com o termo ganha fundo lavanda claro (token `searchHighlight` = `lavender`, texto `textPrimary` por cima, 9,4:1), em todas as ocorrências e sem diferenciar acentos (`splitByMatch`, em `src/utils/text.ts`, devolve os trechos no texto original). O ViewModel põe os trechos no cartão (`titleParts`, só nos cartões achados pelo título; achado só pela descrição não pinta nada) e o `Card` desenha cada trecho achado num `Text` aninhado. Só os cartões cujo destaque muda são redesenhados.
- **Criar quadro (2026-11-03):** na Início, cada pasta tem um "+" tracejado (estilo da coluna "Adicionar coluna") depois do último quadro; na pasta vazia, ele ocupa a linha com "Criar o primeiro quadro". Abre a folha nativa "Novo quadro" (`/folder/[folderId]/new-board`, `NameSheet`), com o aviso da pasta de destino; o quadro entra no fim da pasta, já com as colunas "Pendentes" e "Concluídas" (vazias, decisão do autor), e abre em seguida. Como a "Nova pasta", ainda não entra no histórico (desfazer). **Regra de apresentação:** criar ou nomear algo usa a folha de baixo (pasta, coluna, quadro); escolher opções sobre o que está na tela usa o modal centralizado (filtros).
- **Pastas grandes na Início e tela da pasta (2026-11-03):** cada pasta mostra até `HOME_PREVIEW_BOARDS` (3) quadros; com mais, a última vaga é o bloco "Ver todos" (decisão do autor, 2026-11-08): do mesmo tamanho dos outros, em lavanda, com o ícone de pilha (`Layers`) e "Ver todos ›", alinhados à esquerda como nos quadros (o "+N" saiu, decisão do autor). Ele abre a tela da pasta. Nesse caso o "+" some: o novo quadro fica no "⋮" da pasta ("Novo quadro") ou dentro da pasta. **Layout do card da pasta (Figma `114:2177`, 2026-11-08):** padding 12, cabeçalho numa linha só de 32 com 4 a mais à esquerda (ícone 20, nome, contador, alfinete roxo `primary` se fixada e "⋮"), linha fina `border` (hairline, 8 mais curta de cada lado) entre o cabeçalho e os quadros, com 8 de espaço entre o título e a linha e 12 entre a linha e os quadros, quadros de 64 de altura com o ícone `Columns3` na cor escura da pasta (substituiu a miniatura desenhada) e grade com 8 de espaço. Entre as pastas, 24 (decisão do autor; o Figma usa 10) (`/folder/[folderId]`): mesmo topo do quadro (`ScreenHeader`), com o selo do ícone e da cor da pasta; tocar no nome abre a folha "Personalizar" (futuro atalho para nome, cor e ícone; hoje, a de renomear), e o "…" tem Personalizar, Novo quadro, Fixar quadros e Excluir pasta, busca pelo nome (`Input` com rótulo escondido), grade com "Novo quadro" tracejado no fim, estado vazio com "Criar quadro" e skeleton (decisão do autor). Peças compartilhadas: `ScreenHeader`, `EditableTitle` e `GlassMenu` (em `src/components`) e `BoardGrid` (pastas). Ajustes (só em `__DEV__`) cria pastas com 8 e 30 quadros para testar.
- **Fixar pasta (2026-11-03):** "Fixar no topo" no "⋮" da pasta (só na Início; na tela da pasta, os quadros são fixados pelo "Selecionar") grava `pinned_at` (migração `0003`). As fixadas vêm primeiro na Início, da fixada mais recente para a mais antiga; depois, as outras da usada mais recentemente para a mais antiga (ver "Ordem das pastas na Início", 2026-12-08; antes, pela posição). Antes do "⋮" aparece um alfinete em `primary` (antes `textSecondary` ao lado do nome; mudou com o layout do Figma em 2026-11-08); o nome encolhe antes dele, então nome longo corta com "…" e o alfinete continua visível. Fixada, o menu mostra "Desafixar". **No máximo 3 fixadas** (`PINNED_FOLDERS_LIMIT`): com 3, o "Fixar no topo" some do menu das outras pastas (decisão do autor, sem aviso); o modelo também não fixa a quarta. Ainda não entra no histórico (desfazer).
- **Apagar pasta (2026-11-11, adiantado da etapa 8):** "Apagar" no "⋮" da pasta na Início e no "…" da tela da pasta (antes os dois itens não faziam nada). Alerta nativo "Apagar a pasta "X"?", que diz quantos quadros vão junto ("Os N quadros dela, com as colunas e os cartões, também vão embora."; sem quadros, só o título). Apaga a pasta com os quadros, colunas, cartões (inclusive arquivados) e etiquetas (`removeFolderWithContent` em `folders/model/folderRemoval.ts`, sobre o `removeBoardWithContent`), registra "Apagar Pasta" no histórico e mostra "Pasta apagada" com desfazer. Desfazer recria tudo com os mesmos ids e posições; se a pasta estava fixada e a Início já tem 3 fixadas, ela volta sem fixar. Na tela da pasta, ao confirmar, a tela volta para a Início antes de apagar. ViewModel em `useDeleteFolder`; operações `deleteFolder`/`restoreFolder` no histórico (o `UndoRepositories` ganhou `folders`).
- **Modelos (etapa 8, decisões do autor em 2026-12-03; Figma "Pinny · 01 · Modelos", node `207:16`):** aba Modelos (`TemplatesScreen` + `useTemplatesViewModel`) com o título, "Um bom começo para suas ideias." e o controle segmentado nativo "Prontos" / "Meus modelos" (`SegmentedControl`, em `src/components`, `Picker` do `@expo/ui` com `pickerStyle('segmented')`). Cada modelo é uma linha (`TemplateRow`) com o ícone no fundo do acento, o nome, a descrição e a seta; os salvos têm o "…" (`TemplateMenu`) com Renomear (folha `/templates/[templateId]/rename`) e Apagar (alerta, "Apagar Modelo" no histórico, desfazer). **Sem skeleton** (decisão do autor; o das abas fica para a etapa 14). **Só a partir de um quadro (decisão do autor):** o "+" e o "Criar modelo" do Figma não entram; o estado vazio de "Meus modelos" explica onde fica o "Salvar como modelo". A lupa do Figma na aba também ficou de fora (só 4 prontos). **O que cada modelo leva (decisão do autor):** os 4 prontos (Estudos, Tarefas da semana, Projeto pessoal e Viagem; textos, colunas e cartões de exemplo em `ptBR.templates.ready`, aparência em `readyTemplates.ts`) criam as colunas e os cartões de exemplo; os salvos guardam as colunas, na ordem, e as etiquetas e, com **"Incluir os cartões"** (decisão do autor de 2026-12-04, substitui o "só a estrutura" de 2026-12-03), os cartões ativos: título, descrição, prioridade, etiquetas (pelo nome) e os passos do checklist, que voltam desmarcados; sem prazos (ficariam vencidos), fotos nem arquivados. Os modelos salvos antes disso continuam válidos (os campos novos do cartão têm padrão no `templateContentSchema`). **Prévia** (`/templates/[templateId]`, `TemplatePreviewScreen`): topo com voltar, nome e "Prévia do modelo", o bloco do modelo no acento dele (ícone, frase e detalhes), "Como o quadro vem" com as colunas em miniatura (`TemplateBoardPreview`, um acento por coluna, rola para o lado com mais de 3), as etiquetas (nos salvos) e "Usar este modelo" no pé. **Folha "Novo quadro a partir de X"** (`/templates/[templateId]/new-board`, `NameSheet`): o nome já vem com o do modelo e a pasta é escolhida no **menu nativo da linha "Pasta"** (`MenuPickerField`, em `src/components`; decisão do autor, sem folha sobre folha), começando pela primeira pasta da Início; sem pastas, a folha pede para criar uma. **Visual (2026-12-04):** o `Picker` no estilo `menu` desenhava a opção em fonte do sistema, alinhada à direita e com as setas azuis; agora a caixa segue o `Input` (ícone, opção em Nunito à esquerda e as setas `ChevronsUpDown` em `textSecondary`), e o `Menu` do SwiftUI fica no fundo da caixa, do tamanho dela, com o `Picker` `inline` dentro (o check na escolhida); o conteúdo do app vai por cima sem pegar toques. Com o teclado aberto o menu não abria: tocar na caixa fecha o teclado antes (`Keyboard.dismiss` no `onTouchStart`; conferir no iPhone se abre no mesmo toque). O quadro entra no fim da pasta e abre em seguida (`createBoardFromTemplate`); como o "Novo quadro", não entra no histórico. **"Salvar como modelo"** no "…" do quadro, no grupo de Renomear, Duplicar e Mover (ícone `square.on.square.dashed`): folha `/board/[boardId]/save-template` com o nome do quadro já preenchido; abaixo do nome, a linha "Incluir os cartões" com "12 cartões, sem prazos nem fotos" e o interruptor, **ligado por padrão** (`ToggleRow`, em `src/components`, extraído do modal "Filtrar"; some se o quadro não tem cartões); salvar fecha a folha e mostra "Modelo salvo em Meus modelos" (`saveBoardAsTemplate`). **Nome único (decisão do autor, 2026-12-04):** salvar e renomear não aceitam o nome de outro modelo, salvo ou pronto (ex.: "Viagem"), sem diferenciar maiúsculas, acentos e espaços nas pontas (`isTemplateNameTaken`, `useTemplateNameCheck`). Enquanto o nome bate, a folha mostra "Já existe um modelo com esse nome. Que tal outro?" e o botão fica desligado (o aviso já aparece ao abrir se o nome do quadro repetir); ao salvar, confere de novo no banco. Renomear para o próprio nome não conta. Na prévia e na linha do modelo, o resumo conta os cartões ("3 colunas · 12 cartões · 2 etiquetas"), e cada coluna em miniatura mostra até 4 cartões e "+N cartões". Os salvos ficam na tabela `templates` (migração `0007`), com o conteúdo em JSON validado pelo Zod ao ler (`templateContentSchema`, `templateRepository`). A rota aceita só os ids dos prontos ou um uuid (`templateParamsSchema`).
- **Ordem das pastas na Início (decisão do autor, 2026-12-08):** como num app de notas, as pastas não fixadas vêm da **usada mais recentemente** para a mais antiga; as fixadas continuam no topo, como antes. A marca fica em `folders.activity_at` (migração `0010`; as pastas que já existiam começam com o `updated_at`). **Conta como uso:** criar a pasta, personalizá-la, desarquivá-la, **entrar num quadro dela** e **qualquer mudança no conteúdo** (criar, renomear, mover, fixar ou apagar quadros; colunas; cartões; checklist; fotos; etiquetas do cartão). As mudanças no conteúdo são gravadas por **gatilhos do SQLite** (na migração `0010`, um por tabela e por tipo de mudança), sem código em cada ação; criar, personalizar e desarquivar gravam pelo `folderRepository` (`touch`). Entrar num quadro grava a marca **ao sair dele** (`useBoardData`), e não ao abrir, para o quadro não recarregar logo na entrada (a pasta já aparece no topo quando a Início volta). Fixar, desafixar e arquivar não contam. **Desfazer apagar a pasta** a devolve com a marca de antes (`setActivityAt`), no mesmo lugar. A mesma ordem vale onde as pastas são listadas: busca, "Mover quadro", "Mover N cartões" e a pasta da folha "Novo quadro a partir de X". Empate (mesmo milissegundo): a criada por último primeiro. A posição (`position`) continua no banco para o desfazer, mas não muda mais a Início.
- **Arquivar pasta (etapa 8, decisões do autor em 2026-12-01):** "Arquivar" (`archivebox`) no "⋮" da pasta na Início e no "…" da tela da pasta, sem alerta (nada se perde): a pasta sai da Início e perde a fixação (libera a vaga), entra no histórico ("Arquivar Pasta") e mostra "Pasta arquivada" com desfazer. Pela tela da pasta, a tela volta para a Início antes de arquivar; ela também volta sozinha se a pasta for arquivada em outro lugar. Grava `archived_at` em `folders` (migração `0006`). **Pasta arquivada some de tudo o que é ativo:** Início, busca e as folhas "Mover quadro" e "Mover N cartões" (o `folderRepository.list()` só devolve as ativas; `listArchived()` traz as arquivadas, da arquivada mais recente para a mais antiga). Os lembretes de cartões de pastas arquivadas não devem avisar (decisão para a etapa 9). **Botão na Início:** com alguma pasta arquivada, o "N pastas" à direita de "Minhas pastas" dá lugar ao botão com o ícone de arquivo (`Archive`, 18) e o número de **arquivadas** ("1 arquivada", "2 arquivadas"), com área de toque de 44 por `hitSlop` (`useArchivedFolderCount`); sem nenhuma, volta o "N pastas" da Início. Decisão do autor (2026-12-02): na primeira versão, o ícone ficava colado no "N pastas" (que conta as pastas ativas) e parecia dizer quantas estavam arquivadas. VoiceOver: "Pastas arquivadas, 2 pastas". **Tela "Pastas arquivadas"** (`/folders/archived`, `ArchivedFoldersScreen` + `useArchivedFoldersViewModel`, sem skeleton): o mesmo `FolderCard` da Início com todos os quadros (sem "Ver todos" nem "+") e o "⋮" (`ArchivedFolderMenu`) com "Desarquivar" e "Apagar" (o mesmo alerta e desfazer da Início). No plano, as ações ficavam num menu de contexto ao segurar a pasta; foram para o "⋮" porque o card já tem esse lugar e os quadros dentro dele já respondem ao toque. Para isso, o `FolderCard` recebe o menu pronto (`renderMenu`) em vez das ações da Início. Desarquivar devolve a pasta à Início, sem fixar e no topo das não fixadas (conta como uso; antes ia para o fim) ("Desarquivar Pasta", "Pasta desarquivada"). Desfazer arquivar ou desarquivar volta à posição, à fixação (se a Início tiver vaga) e ao arquivamento de antes (operação `setFolderPlace`, `restoreFolderPlace` em `folders/model/folderArchive.ts`). **Quadro de uma pasta arquivada (opção (a) do autor):** tocar num quadro abre `/board/[boardId]/preview` (`ReadOnlyBoardScreen` + `useReadOnlyBoardViewModel`), só para ver: colunas lado a lado com o encaixe do quadro, cada uma com a própria rolagem, cartões formatados como no quadro (`toColumnItems`), sem arrastar, criar, editar nem abrir o cartão (o `Card` sem toque deixa de ser botão e não acende a borda). No topo, o aviso em lavanda "Esta pasta está arquivada. Para mexer no quadro, desarquive a pasta." e o botão "Desarquivar pasta": a pasta volta e a tela vira o quadro de verdade (`router.replace`), o que também acontece se a pasta for desarquivada em outro lugar. O quadro de verdade fica fora do caminho de propósito, para não mexer no arraste.
- **Fixar quadro na Início (2026-11-03):** na tela da pasta, segurar um quadro abre o menu de contexto nativo do iOS (`ContextMenu` do `@expo/ui`, com o bloco em `RNHostView`) com "Fixar na Início" / "Desafixar" e "Excluir quadro" (vermelho, separado); o VoiceOver tem as mesmas ações no bloco. O menu aparece sempre: com 3 fixados, fica só o "Excluir quadro" (2026-11-08). Segurar mais de `CONTEXT_MENU_HOLD_MS` (300 ms) e soltar não abre o quadro. **Excluir quadro (2026-11-08):** alerta nativo "Excluir o quadro "X"?" (`useDestructiveConfirm`, em `src/hooks`, o mesmo do excluir coluna); apaga o quadro com colunas, cartões (inclusive arquivados) e etiquetas (`removeBoardWithContent`, com retrato), registra "Exclusão de Quadro" no histórico e mostra o aviso de desfazer. Desfazer recria tudo com os mesmos ids, posições e fixação. Se o quadro excluído estava fixado e o usuário fixar outro quadro da mesma pasta depois (pelo menu ou pelo "Fixar quadros"), essa exclusão sai do histórico e não pode mais ser desfeita (`forgetPinnedBoardRestores`, decisão do autor), para a pasta nunca passar de 3 fixados. Grava `pinned_at` em `boards` (migração `0004`). A prévia da pasta na Início mostra primeiro os fixados (do mais recente para o mais antigo) e completa com os outros na ordem da pasta (`orderForPreview`). **No máximo 3 por pasta** (`PINNED_BOARDS_PER_FOLDER`, igual ao que a Início mostra): com 3, a opção some dos outros. O fundo lavanda do bloco passou a marcar os quadros fixados (antes era o primeiro da pasta); o alfinete ao lado do nome aparece só na tela da pasta (na Início, só o lavanda). **Modo "Selecionar" (2026-11-08, substituiu o "Fixar quadros"):** no "…" da tela da pasta. Como a seleção de fotos do iOS: começa vazio, cada quadro ganha um círculo no canto superior direito (vazio ou com check), o toque marca/desmarca sem limite (marcados com o check e a borda roxa; os fixados continuam em lavanda e com o alfinete, e o VoiceOver diz "fixado na Início"), o topo mostra "N selecionados", uma dica e "Cancelar". Embaixo, flutuando, os círculos de Liquid Glass da `GlassToolbar` (54, com ícone de 27; até 2026-11-09 eram de 60), com o alfinete em `primary`: à esquerda o alfinete "Fixar" ou o alfinete riscado "Desafixar" (quando todos os escolhidos já estão fixados); à direita, a lixeira vermelha "Excluir" (mesmo alerta e desfazer do excluir quadro; vários quadros viram uma ação só no histórico, "Exclusão de Quadros"). Sem seleção, os dois ficam visíveis e apagados (2026-11-10; antes sumiam). **O "Fixar" some** quando a pasta passaria de 3 fixados, contando os já fixados (`selectionPinAction`); a dica do topo explica o limite. Fixa na ordem da escolha (`pinBoards`); os fixados aparecem primeiro também na tela da pasta.
- **Selecionar cartões (etapa 6.5, 2026-11-09):** "Selecionar" (ícone `checkmark.circle`, o padrão do iOS para selecionar num menu; o texto era "Selecionar cartões" e encurtou por decisão do autor) no "…" do quadro liga o modo de seleção, na mesma mecânica do "Selecionar" da tela da pasta: começa vazio, cada cartão ganha a bolinha no canto superior direito (`SelectionCheck`, em `src/components`, compartilhada com o `BoardTile`) e o toque marca/desmarca. Marcado: fundo lavanda `secondary` (o mesmo do quadro fixado), borda `primary` e check (decisão do autor). O topo mantém o voltar; o título vira "N selecionados" (sem renomear), o subtítulo vira a dica e o "…" vira a pílula de Liquid Glass "Cancelar" (`GlassTextButton`, em `src/components`), que sai do modo (decisão do autor). Enquanto seleciona, cartões e colunas não arrastam, o "puxar para excluir" fica desligado, o nome da coluna não é renomeado (o lápis fica bem apagado, `opacity-25`), o "…" da coluna some deixando o espaço dele (`isMenuHidden`), e somem o "Adicionar cartão" das colunas (também o do estado vazio) e a coluna "Adicionar coluna" do fim do quadro (decisões do autor: uma tarefa de cada vez). Os filtros continuam ativos; no VoiceOver o cartão vira caixa de seleção, sem as ações de mover. Estado em `useCardSelection` (sobre o `useSelection`, em `src/hooks`, também usado pela pasta); o `Set` dos marcados desce para as colunas e só o cartão que muda é redesenhado (`toggleSelect` em `cardActions`, com identidade fixa). **Selecionar todos / Limpar (2026-11-09):** no lugar do "…" da coluna, ao lado da contagem, um texto pequeno tocável (`text-tag`, roxo escuro `onSecondary`, área de toque completada por `hitSlop`; `ColumnSelectionToggle`, no `accessory` do `ColumnHeader`): "Selecionar todos" (em duas linhas, "Selecionar" em cima e "todos" embaixo, centralizado, para ocupar pouco espaço) marca os cartões à mostra da coluna (com filtro, só os que passam); com qualquer cartão da coluna marcado, vira "Limpar" e desmarca só os daquela coluna (inclusive os escondidos pelo filtro). Coluna sem cartões à mostra não mostra o botão. **Ações em lote (2026-11-09):** círculos de Liquid Glass **flutuando no pé da tela, por cima do quadro** (`GlassToolbar`, em `src/components`, também usada pela tela da pasta): a barra não tem fundo nem espaço próprio, então o quadro não encolhe; na mesma altura da barra da pasta (8 acima da área segura). Durante a seleção, a legenda de baixo ("Segure um cartão ou uma coluna…") sai e as colunas descem até o pé da tela, com os botões por cima delas (decisão do autor). Círculo de 54 com ícone de 27 (`GlassIconButton` `large`, 10% menor que os 60/30 de antes), ícones coloridos com tons da paleta (decisão do autor, 2026-11-09, no lugar do cinza): Mover em `primary` (roxo), Arquivar em `babyBlueInk` (azul) e Apagar em `destructiveIcon` (`#D9493C`, vermelho-coral vivo, 4:1 sobre o creme; só para ícones, os textos de alerta continuam em `alert`) (decisões do autor). Segue o padrão do Mail do iOS (decisão do autor): **Mover** (`FolderInput`) à esquerda, **Arquivar** (`Archive`) no meio e **Apagar** (lixeira vermelha) à direita, sem "…" (com só 3 ações, ele esconderia opções; entra se vierem Prioridade, Etiquetas e Prazo na etapa 7). Sem seleção, os botões **ficam visíveis e apagados** (opacidade 70%, `disabled` do `GlassIconButton`), como nos apps da Apple (na tela da pasta também, desde 2026-11-10: o alfinete e a lixeira ficam apagados sem seleção; o alfinete só some quando fixar passaria do limite de 3). "Mover para outra coluna" e "Mover para outro quadro" viraram um botão só: a folha nativa `/board/[boardId]/move-cards?cardIds=` ("Mover N cartões para:", `MoveCardsScreen`) abre no quadro atual com as colunas dele; "Trocar" mostra os quadros por pasta. Os cartões vão para o fim da coluna, na ordem do quadro; em outro quadro, as etiquetas são trocadas pelas de lá com o mesmo nome e cor (as que faltam são criadas). Arquivar grava `archived_at` (somem do quadro); Apagar pede o alerta "Apagar N cartões?" e apaga numa transação só (`removeMany`). Cada ação é uma só no histórico ("Movimento de Cartões", "Arquivar Cartões", "Apagar Cartões"; operações novas `deleteCards`, `restoreCards` e `setCardLabels`), fecha o modo de seleção e mostra o aviso de desfazer. Regras em `features/board/model/cardBatch.ts`; ViewModel em `useCardBatchActions`; a folha avisa o quadro que terminou por `cardsMovedSignal`.
- **Arraste em lote "pilha" (2026-11-10), como no Fotos do iOS:** no modo "Selecionar", segurar um cartão marcado (só os marcados arrastam, `isDragEnabled`) junta os outros marcados embaixo dele: eles voam até o dedo (220 ms, só os que estão à vista; os de fora da tela aparecem com fade) e saem da ordem das colunas na UI thread, que fecham o espaço (`useBatchOrigin`, `useBatchColumnOrder`). A pilha (`DragStack`) mostra até 5 cartões (o segurado e 4 cópias com o visual de marcado), com ângulos alternando (-5°, -2°, -8°, +1°, -11°; `stackRotation` em `model/batchStack.ts`, valores no token `batchStack` do `motion.ts`). Toque tátil ao juntar. Sem bolinha com o total, e as bolinhas de seleção somem durante o arraste (decisões do autor). A vaga tem a altura do segurado e a rolagem automática é a mesma do arraste de um cartão. **Soltar:** em outra coluna, os cartões entram juntos na vaga (o segurado primeiro, depois os outros na ordem do quadro), numa ação só no histórico, e a seleção fecha (`useBatchMove`, `moveSelectionTo`); o segurado assenta sem quique (só desliza, 150 ms). **Na própria coluna do segurado, em qualquer vaga, cancela** (decisão do autor): os cartões voltam voando, nada é gravado e a seleção continua. Na coluna "Adicionar coluna" (que reaparece durante a pilha, com "Solte para criar uma coluna com estes cartões"), abre a folha "Nova coluna" com todos os marcados, na ordem em que foram marcados. Filtro, busca, recarga do banco e gesto interrompido pelo sistema devolvem os cartões às colunas e mantêm a seleção. Com "Reduzir movimento", sem voo nem giro. **Sem anúncio do VoiceOver nem dica na tela (decisão do autor, 2026-11-11):** a pilha é só gesto; a alternativa sem gesto (regra 15) é o botão "Mover" da barra de ações em lote. A mola de assentar (`dragSpring`) usa `energyThreshold: 1e-6`, porque o padrão do Reanimated arrastava a cauda por ~3,5 s com a cópia por cima. Estado em `useBatchDrag` (`drag.batch`).
- **Arquivados do quadro (2026-11-09):** "Arquivados" (`archivebox`) no "…" do quadro, logo abaixo de "Nova coluna", abre a tela `/board/[boardId]/archived` (`ArchivedCardsScreen`), com o mesmo topo do quadro (voltar, "Arquivados" e o nome do quadro) e, por enquanto, só uma coluna só de leitura "Cartões arquivados" (`Column` com `isReadOnly`: sem lápis, "…" nem "Adicionar cartão") com os cartões arquivados de todas as colunas, do arquivado mais recente para o mais antigo (`loadArchivedCards`, `listArchivedByColumns`). Sem skeleton. **Variação B (decisão do autor, 2026-11-21; substitui o "Fica assim, sem desenho novo" de 2026-11-11):** a tela abre **agrupada por coluna de origem**, uma seção por coluna, na ordem do quadro (colunas sem arquivados não aparecem; `groupArchived` + `toArchivedGroups`). Cada seção (`ArchivedSection`) tem fundo `columnBackground`, cantos de 24 e um cabeçalho tocável de 44pt com chevron (para baixo aberta, para a direita fechada), o nome e a contagem (`CountBadge`, em `src/components`, o mesmo selo da coluna do quadro). Tocar abre ou fecha: todas começam abertas, o estado vale só com a tela aberta (`useArchivedSections`), a altura anima na UI thread e os cartões continuam montados (com "Reduzir movimento", direto; fechada, some para o VoiceOver). VoiceOver: botão com `expanded` e o rótulo "Em andamento, 2 cartões arquivados". Cada mudança na busca ou no filtro abre as seções que têm resultado (`openSectionsWithResults`); limpar a busca não reabre as que o usuário fechou. **Cartão:** sem o prazo e sem a coluna (a seção já diz a origem), com a linha "Arquivado hoje, 10:20" / "Arquivado ontem, 19:10" / "Arquivado em 16 nov" (com o ano se for outro; `formatArchivedAt`, prop `footnote` do `Card`); a prioridade continua. Sem nenhum arquivado, fica o bloco único "Cartões arquivados" com o estado vazio (não recolhível). **Folha "Cartão arquivado" (etapa 2 da Variação B, 2026-11-22):** fora do modo "Selecionar", tocar no cartão abre a folha nativa `/card/[cardId]/archived` (`ArchivedCardScreen` + `useArchivedCardViewModel`, `SheetLayout` com `footer`, a que expande; sem skeleton, decisão do autor). Segurar continua abrindo só o menu de contexto (o toque longo de `CONTEXT_MENU_HOLD_MS` não abre a folha, como no `BoardTile`). Só leitura: título "Cartão arquivado" com o ícone de arquivo, etiquetas e prioridade, o título do cartão (`text-title`, 22), a descrição (some se vazia) e as linhas de informação com ícone Lucide e linha fina entre elas: "Coluna de origem", "Arquivado" ("Hoje, 10:20", `formatArchivedValue`), "Prazo" ("Hoje, 18 mai · 10:00", só com prazo; `formatDueDate` em `card/viewmodel/dueDateText.ts`, o mesmo do bloco do detalhe) e "Checklist" ("3 de 3", só com passos); a regra fica em `toArchivedCardSheet`. No rodapé, o botão primário "Desarquivar em <coluna>" (o mesmo `unarchiveCards`, agora em `useUnarchiveCards`, compartilhado com a tela) e o texto vermelho "Apagar" (`useCardDelete`, alerta "Apagar o cartão "X"?"). Desarquivar ou apagar fecha a folha; ela também fecha sozinha se o cartão deixar de estar arquivado ou sumir. Editar continua exigindo desarquivar antes. **"…" do topo (2026-11-11):** menu nativo (`ArchivedMenu`, sobre o `GlassMenu`) com Buscar, Selecionar, Filtrar, o submenu Ordenar (`Picker` do `@expo/ui` com `pickerStyle('menu')`, o submenu padrão do iOS: check na coluna do sistema e a opção em uso embaixo do nome; um `Menu` aninhado com o check como ícone desalinhava os itens) e, separado e em vermelho, "Apagar todos" (só com arquivados). Busca, filtro e ordem valem só com a tela aberta. **Buscar:** a mesma do quadro (`GlassSearchField` no lugar do título e do "…", o voltar fecha a busca, `useBoardSearch` + `matchesSearch`, marca-texto no título, "Nenhum cartão com essa busca." e o anúncio "N cartões encontrados"); como a lista é pequena, os cartões que não batem saem da lista (sem o `display: none` do quadro). Rolar esconde o teclado. **Filtrar:** o mesmo modal do quadro (`BoardFilterModal` + `useBoardFilter`, que agora recebe a lista de cartões em vez do `BoardData`); com filtro ligado, aparece a linha de chips (`BoardToolbar`) abaixo do topo. **Ordenar:** "Mais recentes" (padrão) ou "Mais antigos", a ordem dentro de cada seção (o "Por coluna de origem" saiu em 2026-11-21: virou o padrão). **Selecionar:** a mesma mecânica do quadro (`useCardSelection`, `SelectionCheck`, "Selecionar todos/Limpar" de cada coluna, "Cancelar" no lugar do "…"); o "Selecionar todos/Limpar" fica à direita do cabeçalho da seção, fora da área de abrir/fechar; embaixo, a `GlassToolbar` com **Desarquivar** (`ArchiveRestore`, roxo) e **Apagar** (lixeira vermelha), apagados sem seleção. **Apagar todos** apaga todos os arquivados do quadro, ignorando busca e filtro, com o alerta "Apagar os N cartões arquivados?". Apagar (selecionados ou todos) usa o `useCardDelete` (extraído do lote do quadro, `removeCards`, "Apagar Cartões" no histórico). **Desarquivar:** segurar o cartão abre o menu de contexto nativo do iOS (`ArchivedCardMenu`, `ContextMenu` do `@expo/ui` com o cartão em `RNHostView`, que acompanha a altura do cartão) com "Desarquivar"; o VoiceOver tem a mesma ação no cartão. Um ou vários (`unarchiveCards`, sobre o `moveCards`), **cada cartão volta para o topo da coluna de onde saiu**, na ordem da tela (decisão do autor, 2026-11-11; antes iam todos para a primeira coluna do quadro, o que mudava o sentido do cartão, ex.: um concluído voltava como pendente). A coluna de origem sempre existe: apagar a coluna apaga os arquivados dela junto. Uma ação só no histórico ("Desarquivar Cartões": desfazer os arquiva de novo nas posições de antes) e o aviso "N cartões desarquivados em X" (sem o "em X" quando voltam para colunas diferentes). Ações em `useArchivedActions`.
- **Detalhe do cartão (etapa 7, decisões do autor em 2026-11-13):** abre numa **tela cheia** ao tocar no cartão, como no Figma: topo "Seu cartão" (`ScreenHeader`) com o caminho "Pasta / Coluna" de subtítulo, o voltar e o "…" de vidro. **Começou como folha nativa e virou tela no mesmo dia (decisão do autor):** o cartão é a base de várias folhas (prioridade e etiquetas, nova etiqueta, mover, data e horário, fotos), e folha sobre folha sobre folha ficava ruim; o conteúdo também vai crescer (checklist, fotos) e o teclado briga menos numa tela. Regra que vale para o app: tela para o conteúdo principal, folha de baixo para escolher ou criar algo pequeno. **Salva na hora**, sem botão "Salvar" (como Notas e Lembretes): cada edição grava sozinha e entra no histórico. **Sem skeleton** (um registro só, do banco local). Fotos com `expo-image-picker` (câmera e galeria, permissão na hora do uso) e `expo-image-manipulator` (miniatura e foto regravada sem o EXIF de localização), instalados com aprovação do autor; data e horário com o `DatePicker` do `@expo/ui`, que já estava instalado.
  - **Partes 1 e 2 (2026-11-13):** tocar no cartão do quadro abre a tela `/card/[cardId]` (empilhada, sem a barra nativa; antes era uma folha do tamanho do conteúdo, que saiu com a troca para tela); no modo "Selecionar", o mesmo toque marca e desmarca (`pressCard` no ViewModel, `press` em `cardActions`). Fora do modo, o cartão tem a dica "Abre o cartão" no VoiceOver. A tela (`CardDetailScreen` + `useCardDetailViewModel`) mostra no topo o caminho "Pasta / Coluna" e o "…" (`CardDetailMenu`, `GlassMenu`: Mover para…, Arquivar, Apagar), o título e a descrição editáveis (`CommitTextField`: grava ao sair do campo, só se mudou; título vazio volta ao anterior), as etiquetas, a prioridade e o prazo (`DeadlineChip`, extraído do `Card`), e o status (a coluna, que abre a folha "Mover para…"). O modelo fica em `features/card/model`: `loadCardDetail`, `cardEdits.ts` (cada edição devolve o desfazer; nada mudou = nada no histórico), `attachmentRepository.ts`, e o histórico ganhou as operações do checklist. Apagar usa o `useCardDelete` do quadro; a tela fecha pela recarga quando o cartão some.
  - **Parte 3 (2026-11-13): prioridade e etiquetas, numa folha só** (pedido do autor: sem abrir um menu e depois uma folha). O **"+"** no fim da linha de chips do detalhe (Figma), tocar nas etiquetas ou no chip de prioridade abrem a folha **"Prioridade e etiquetas"** (`/card/[cardId]/labels`, `CardLabelsScreen` + `useCardLabelsViewModel`, `SheetLayout` com rodapé): em cima, a prioridade (`PriorityPicker`: os chips do quadro como rádio, com o anel roxo na escolhida, e "Nenhuma" para tirar); embaixo, as etiquetas do quadro como caixas de seleção (`OptionRow`, que foi para `src/components` e ganhou `isMultiple` e `content`); no rodapé, o botão "Nova etiqueta" (primário, roxo cheio: o secundário tinha o mesmo lavanda das etiquetas marcadas, decisão do autor de 2026-11-14), que abre a folha **"Nova etiqueta"** (`/card/[cardId]/new-label`, `NewLabelScreen` + `useNewLabelViewModel`): o `NameSheet` (que ganhou `children` para campos extras) com a cor logo abaixo do nome (`ColorSwatchPicker`, em `src/components`, com os 5 acentos; já vem na primeira cor que o quadro não usa). **Por que folha própria (2026-11-13):** com o campo no rodapé da folha "Etiquetas" (que expande), o teclado levava a folha para a tela toda e cobria o campo; a folha de nome tem uma parada só e sobe junto com o teclado. **Regra:** campo de texto nunca no rodapé de folha que expande; criar ou nomear algo abre uma folha de nome. Criar já marca no cartão; nome igual a uma etiqueta do quadro (sem diferenciar acentos e maiúsculas) marca a existente em vez de duplicar (`findOrCreateLabel` em `cardEdits.ts`). Desfazer desmarca; a etiqueta criada continua no quadro. Editar e apagar etiquetas do quadro ficaram para depois (afetam todos os cartões).
  - **Parte 4 (2026-11-14): data e horário.** Entre a descrição e o status, o **bloco do prazo** do Figma (`DueDateBlock`): calendário, "Hoje, 18 mai · 10:00" (`formatDayWithDate` + `formatClockTime`, em `src/utils/date.ts`: Hoje/Amanhã/Ontem ou "Sex, 22 mai", com o ano se for outro) e o lápis, no fundo do tom do estado do prazo (o mesmo do chip, `deadlineStyle`) e com o ícone na cor escura do acento (`labelInkColor`, que foi para o `Chip` e substituiu o mapa da pasta). Sem prazo, vira "Adicionar data e horário" em `columnBackground`. O lembrete do Figma ("Lembrete às 9:45") fica para a etapa 9. Tocar abre a folha **"Data e horário"** (`/card/[cardId]/due-date`, `CardDueDateScreen` + `useCardDueDateViewModel`, uma parada só): o calendário com o horário embaixo (o `DatePicker` nativo do `@expo/ui`, em português pelo `environment('locale', 'pt_BR')`; ver os ajustes abaixo), **"Salvar"** e, se o cartão já tem prazo, **"Remover prazo"**. **Exceção ao "salva na hora":** o calendário muda só um rascunho, porque cada toque nele viraria uma ação no histórico; salvar e remover gravam e entram no histórico ("Edição"), e fechar a folha puxando descarta. **Ajustes de 2026-11-16 (decisões do autor):** com uma data diferente da que abriu, puxar para fechar pede o alerta nativo "Descartar alterações?" ("Descartar" / "Continuar editando", `usePreventRemove`); sem mudança, fecha direto. "Remover prazo" virou texto vermelho sem fundo (variante `destructive` do `Button`, cor `alert`). **Calendário e horário nativos:** o calendário (`DatePicker` do `@expo/ui`, estilo `graphical`, só o dia) e o horário (estilo `compact`, à direita de "Horário") são dois seletores. No iOS 26 o dia escolhido, o mês/ano e os números ficam em preto e não aceitam outra cor (nem `tint` do SwiftUI nem `UIDatePicker.appearance()` mudam; testado com rebuild). Um calendário próprio do app chegou a ser feito e foi desfeito no mesmo dia: o autor preferiu manter o nativo. Números do calendário um tamanho de Dynamic Type abaixo do escolhido no iPhone (`oneSizeSmaller`, em `src/utils/dynamicType.ts`, continua crescendo com a fonte grande do sistema). Entre o calendário e o horário, uma linha de 1pt (`HairlineDivider` com `weight="regular"`) e 16 acima e abaixo da linha do horário; título menor (`titleSize="compact"`, `text-header-title`), 14 a mais acima do título (`topSpace="roomy"`, 46) e 24 embaixo dos botões. **Onde ainda há texto preto no app:** só no que o iOS desenha (menus "…", alertas, menu de contexto); todo texto do app já usa os tokens, e o sistema não deixa trocar a cor desses (nem a do calendário nativo da folha "Data e horário"). Sem prazo, a folha abre em amanhã às `DEFAULT_DUE_HOUR` (9h, `initialDueDate`).
  - **Partes 5 e 6 (2026-11-17): checklist e fotos**, abaixo do status, como no Figma.
    - **Checklist** ("Um passo de cada vez", com "2 de 3" em `onSecondary` e a `ProgressBar`, que desliza até o novo valor a cada mudança desde 2026-11-21, `duration.normal`, sem animar ao abrir e direto com "Reduzir movimento"; `ChecklistSection` + `useCardChecklist`): caixa de seleção marca; o texto do passo é editado ali mesmo (`CommitTextField`) e **apagar o texto e sair do campo apaga o passo** (como no Lembretes; o VoiceOver também tem a ação "Apagar passo"). No fim, o campo "Adicionar um passo": "OK" adiciona e deixa o campo pronto para o próximo. Cada mudança entra no histórico ("Edição do Checklist").
    - **Fotos** ("Anexos", `PhotoSection` + `useCardPhotos`): "+ Adicionar" abre a folha de ações do iOS (`ActionSheetIOS`: Tirar foto, Escolher da galeria). Cada foto mostra a miniatura, "Foto de 18 mai" e "Foto · 1,8 MB" (`formatFileSize`), e o "…" (Ver foto, Apagar). Tocar abre a tela da foto (`/card/[cardId]/photo/[attachmentId]`, `CardPhotoScreen`, foto inteira e "…" com Apagar). Apagar pede confirmação e tem desfazer ("Apagar Foto"); anexar várias da galeria é uma ação só ("Foto Anexada").
    - **Serviço** (`photoService`, atrás da interface `PhotoService`): `expo-image-picker`, `expo-image-manipulator` e `expo-file-system` (este também instalado, para guardar as fotos fora do cache). Toda foto é regravada como JPEG novo (sai sem EXIF, inclusive a localização), com o lado maior limitado a `PHOTO_MAX_EDGE` (2048) e uma miniatura de `PHOTO_THUMBNAIL_WIDTH` (320). Ficam em `Documentos/attachments/`, e o banco guarda o **caminho relativo** (`attachments/<id>.jpg` nas colunas `uri`/`thumbnailUri`): o caminho absoluto do app muda a cada atualização no iOS.
    - **Permissões (regra 6):** a galeria do iOS (PHPicker) **não pede permissão** (só a foto escolhida chega ao app), então o app não declara acesso às fotos (`photosPermission: false` no plugin do `expo-image-picker`). O microfone passou a ser declarado na etapa 10, pela voz: o `microphonePermission: false` do `expo-image-picker` **saiu** (2026-12-09), porque esse plugin apagava do `Info.plist` o texto do microfone posto pelo `expo-speech-recognition`, e o iOS fechava o app ao pedir o microfone. **Regra:** não pôr `false` numa permissão que outro plugin declara; depois de mudar plugins no `app.json`, rodar `npx expo prebuild` e conferir o `ios/Pinny/Info.plist` antes do rebuild. A câmera: na primeira vez, a folha "Usar a câmera" (`/card/[cardId]/camera-permission`) explica antes do pedido do sistema; liberada, a câmera abre quando a tela do cartão volta à frente (`cameraPermissionSignal` + `useFocusEffect`). A folha é curta (decisão do autor, 2026-11-21): título, uma frase ("Para tirar fotos para os seus cartões. Elas ficam só no seu celular.") e "Continuar"/"Agora não". Negada antes, o alerta "Câmera desligada para o Pinny" oferece "Abrir Ajustes" (`useDestructiveConfirm` ganhou `confirmStyle: 'default'`). Sem câmera, o resto funciona e a galeria continua disponível.
    - **Ficou para depois:** os arquivos de fotos apagadas continuam no aparelho (o desfazer precisa deles); a limpeza dos arquivos sem cartão entra com o "Apagar todos os meus dados". 
    - **Foto de capa (2026-11-21, pedido do autor, como no Figma):** a miniatura de uma foto aparece no topo do post-it do quadro (e ao arrastar, na pilha, na coluna levantada e nos Arquivados; `thumbnail` do `BoardCardItem`, caminho resolvido por `photoUri` em `card/model/photoFiles.ts`). Uma capa por cartão, gravada em `attachments.is_cover` (migração `0005_attachment_cover`). **A primeira foto do cartão vira a capa sozinha** (decisão do autor, como no Trello); se o cartão já tem fotos, uma nova não muda a capa. No "…" da foto: "Usar como capa" ou "Tirar da capa"; a capa ganha o selo "Capa" na lista. Trocar entra no histórico ("Troca de Capa", operação `setCardCover`); apagar a foto da capa tira a capa junto e desfazer a traz de volta (se outra virou capa no meio-tempo, a foto volta sem ser capa).
  - **Parte 7 (2026-11-22): prazo visual nos cartões, conferido com a seção 5.3 e o Figma ("Estados de cartão", node `3:46263`).** O Figma marca o estado **só pelo chip de prazo**, sem borda nem fundo no cartão, e o autor manteve assim (decisão de 2026-11-22): normal = "20 mai" em azul-bebê; em breve (até `DEADLINE_SOON_HOURS`, 24 h) = "Hoje, 10h · Em breve" em manteiga; atrasado = "17 mai · Atrasado" em pêssego com texto `alert`; concluído = menta com check. **De outro ano, o chip mostra o ano** ("20 mai 2027", `formatDueDate`). **O estado acompanha o tempo:** com o quadro ou o detalhe aberto, recalcula a cada `DEADLINE_REFRESH_MS` (1 min) e ao voltar do segundo plano (`usePeriodicRefresh` e `useNow`, em `src/hooks`; o timer para em segundo plano). No quadro, `refreshColumnItems` reaproveita os cartões que não mudaram: só os que trocaram de estado são redesenhados e, sem mudança, nada é. **Marcar como concluído** ficou para a etapa 11 (decisão do autor) e entrou em 2026-12-12: o `completedAt` é gravado ao entrar numa coluna de concluídos (ver "Automações da coluna").
  - **Criar cartão foi para a etapa 10 (decisão do autor, 2026-11-22):** a folha "Criar cartão" (antes a parte 8 da etapa 7) sai daqui e entra junto com a voz. Até lá, o "Adicionar cartão" continua criando o cartão de exemplo.
- **Lembretes (etapa 9.1, decisões do autor em 2026-12-04; Figma "Pinny · 02 · Lembretes" e "03 · Permissões"):** `expo-notifications` (só notificações locais) e `expo-calendar` instalados com aprovação do autor. Ao instalar, o Expo subiu o SDK de 58.0 para 58.1 e outros pacotes na mesma versão (`npx expo install --check` limpo): pede `npx expo prebuild` e rebuild. **Dado:** `cards.reminder_minutes` (migração `0008`; 0 = na hora, null = sem lembrete). **Na folha "Data e horário":** embaixo do horário, a linha "Lembrete" com o menu nativo (decisão do autor; a lista do Figma deixava a folha mais alta que a tela): Na hora, 15 min antes, 1 hora antes, 1 dia antes e Nenhum (`REMINDER_OPTIONS_MINUTES`). Prazo novo já vem com 15 min (`DEFAULT_REMINDER_MINUTES`, como no Figma); cartão que já tinha prazo antes da etapa 9 fica sem lembrete. Mudar o lembrete também conta como mudança para o "Descartar alterações?". Salvar grava prazo e lembrete juntos (uma "Edição" no histórico); "Remover prazo" tira os dois. **Permissão (regra 6):** na primeira vez que um prazo é salvo com lembrete, a folha fecha e abre "Ative as notificações" (`/permissions/notifications`, `PermissionSheet` em `src/components`, o bloco do Figma no acento com o ícone, "Continuar" e "Agora não"), antes do pedido do iOS. Negada, o lembrete continua salvo no cartão e a folha "Data e horário" mostra "As notificações do Pinny estão desligadas no iPhone." com "Abrir Ajustes". **No detalhe do cartão:** o bloco do prazo ganha a linha "Lembrete às 09:45" / "Lembrete na hora" / "Lembrete 1 dia antes, às 10:00" (`reminderLine`), também lida pelo VoiceOver. **Agendamento (`features/reminders`):** em vez de agendar a cada edição, o `ReminderListener` (no layout raiz) deixa as notificações agendadas iguais ao banco: ao abrir o app, ao voltar do segundo plano e a cada mudança no banco (juntando mudanças em `REMINDER_SYNC_DELAY_MS`). `planReminders` decide o que deveria tocar (só o futuro, dos mais próximos, até `MAX_SCHEDULED_REMINDERS` = 60, abaixo do limite de 64 do iOS) e `diffReminders` mexe só no que mudou (cada notificação leva uma marca com horário, título e texto). Assim, desfazer, apagar, arquivar o cartão ou a pasta e concluir também cancelam o lembrete, sem código em cada ação. Não tocam: cartões arquivados, concluídos ou em pasta arquivada. Uma notificação por cartão (id `reminder:<cartão>`): título = nome do cartão, texto = "Hoje às 10:00 · Estúdio criativo" (contado do momento em que toca). Com o app aberto, aparece como banner; tocar abre o cartão (`useLastNotificationResponse`). O banner, o toque no lembrete e o "Abrir Ajustes" passam pelo `notificationService` (`showWhileOpen`, `onReminderTapped`, `openSettings`): o ViewModel não chama o `expo-notifications` direto (REGRAS.md, regra 1). A rodada de sincronização (ao abrir, ao voltar do segundo plano e a cada mudança no banco, juntando mudanças em `DATA_SYNC_DELAY_MS`, uma por vez) é o `useDataSync` (em `src/hooks`), também usado pelo calendário do iPhone.
- **Cor e ícone da pasta (etapa 8, 2026-12-04, recomendações do autor):** as folhas "Nova pasta" e "Personalizar pasta" (antes "Renomear pasta"; abre pelo "Personalizar" do menu e pelo toque no nome) têm, abaixo do nome, a **Cor** (`ColorSwatchPicker`, os 5 acentos) e o **Ícone** (os 8 de `FOLDER_ICONS`, em círculos de 40: o escolhido no fundo da cor, com o ícone na cor escura dela e a borda roxa; os outros em `columnBackground` com o ícone em `textSecondary`), em `FolderAppearanceFields`. A pasta nova começa em `folder` + `lavender`. O rascunho fica em `useFolderAppearanceDraft`; salvar grava nome, ícone e cor juntos (`folderRepository.customize`, que substituiu o `rename`). Personalizar não entra no histórico (como o renomear de antes).
- **Calendário do iPhone (etapa 9.3, 2026-12-04, recomendações do autor):** interruptor "Sincronizar com a agenda do celular" no **pé da Agenda** (`CalendarSyncToggle`, num cartão claro, `ToggleRow` com a linha "Os prazos dos cartões aparecem no calendário "Pinny" do iPhone."), **começa desligado**; em Ajustes, entra na etapa 12. **Só do Pinny para o iPhone:** o app cria o calendário "Pinny" (na conta do calendário padrão, cor `primary`) e escreve nele; a sincronização não lê os outros calendários (ler, só para mostrar, é a opção "Mostrar eventos do celular", ver "Eventos do celular na Agenda"). Cada cartão com prazo vira um **evento de 30 minutos** (`CALENDAR_EVENT_MINUTES`) que começa no horário do prazo, com o título do cartão e a nota "Quadro · Coluna"; **concluídos continuam**, com " · Concluído" na nota. Ficam de fora os arquivados e os de pastas arquivadas. **Como sincroniza (`features/calendarSync`):** como os lembretes, por conciliação (`useCalendarSync` + `CalendarSyncListener` no layout raiz, sobre o `useDataSync`): `planEvents` decide os eventos, `diffEvents` compara com a tabela `calendar_events` (migração `0009`: cartão, evento e uma marca do que o evento mostra; sem chave estrangeira, para apagar o evento de um cartão apagado) e só o que mudou é criado, atualizado ou apagado. Evento apagado à mão no app Calendário volta como novo; calendário "Pinny" apagado à mão é criado de novo com tudo. O `expo-calendar` fica atrás do `calendarService` (o ViewModel não chama o nativo). A preferência fica em `preferences` (`calendarSync` e `calendarId`; o `preferencesRepository` ganhou `getText`/`setText`). **Permissão (regra 6):** ligar pela primeira vez abre a folha "Seu calendário no Pinny" (antes "Seus prazos no calendário") (`/permissions/calendar`, `PermissionSheet` em azul-bebê); "Continuar" mostra o pedido do iOS e, liberado, liga. Negado antes, o alerta "Calendário desligado para o Pinny" oferece "Abrir Ajustes". O acesso pedido é o completo: o de "só escrever" do iOS 17 não deixa criar um calendário próprio. **Desligar (regra 20):** alerta "Parar de sincronizar?" com "Apagar o calendário" (vermelho; apaga o calendário "Pinny" com os eventos), "Manter os eventos" (ficam como estão e voltam a ser atualizados se religar) e "Cancelar" (o `useDestructiveConfirm` ganhou a terceira opção, `secondaryLabel`). "Apagar todos os meus dados" (etapa 12) também deve apagar o calendário "Pinny".
- **Eventos do celular na Agenda (decisão do autor, 2026-12-08; opção recomendada entre manter só Pinny → iPhone e sincronizar nos dois sentidos):** a sincronização da 9.3 continua só do Pinny para o iPhone, e uma opção a mais, **"Mostrar eventos do celular"** (`PhoneEventsToggle`, num cartão abaixo do interruptor da sincronização; **começa desligada**), mostra na Agenda os eventos dos calendários do iPhone **só para ver**: eles não viram cartões e não são guardados. **Calendários:** ligada, a linha "Calendários · 3 de 5" abre a folha "Calendários na Agenda" (`/agenda/calendars`, `PhoneCalendarsScreen`, caixas de seleção com o pontinho da cor de cada calendário; cada toque já grava). Começam marcados os sugeridos: **sem aniversários nem calendários assinados** (ex.: Feriados); o próprio "Pinny" nunca aparece (os prazos já são cartões). A escolha fica em `preferences` (`phoneEvents`, `phoneCalendarIds` em JSON validado pelo Zod; sem escolha, os sugeridos). **Na Agenda:** na grade do mês e na faixa da semana, até 3 pontinhos por dia na cor de cada calendário (`EventDots`; a grade passou a 80 de altura); na lista do dia, os eventos entram junto com os cartões, os de **dia todo primeiro** e depois pelo horário, numa linha mais simples (`PhoneEventRow`: barrinha na cor do calendário, horário ou "Dia todo", título e o nome do calendário escrito, para não depender só da cor), e a contagem vira "2 cartões · 1 evento". Evento de dia todo de vários dias aparece em cada dia. **Tocar abre o evento na tela do sistema** (`openInCalendar`, na ocorrência do dia nos repetidos). O mês com só eventos não mostra "Nada marcado neste mês". Os eventos recarregam ao trocar de período, quando o banco muda e ao voltar do segundo plano (`useAgendaPhoneEvents`); sem acesso ou com erro, a Agenda mostra só os cartões. **Permissão:** a folha virou "Seu calendário no Pinny" e serve às duas opções (`/permissions/calendar?purpose=sync|events`; liberado, liga a que foi pedida); o alerta de acesso negado e a leitura do estado são compartilhados (`useCalendarAccessState`). **Textos de privacidade atualizados** (folha e `calendarPermission` do `app.json`, que pede rebuild): o Pinny cria o calendário "Pinny" e, se o usuário quiser, mostra os eventos dos calendários escolhidos; nada sai do celular. Cores dos calendários vêm do iPhone (dado do usuário, por `style`, não token).
- **Agenda (etapa 9.2, 2026-12-04; Figma "Agenda · Visão mensal/semanal" com os estados vazios de "Pinny · 04 · Agenda"):** o autor seguiu as recomendações: layout antigo (Mês/Semana na mesma tela, lista do dia embaixo), **sem skeleton**, **semana começando no domingo** (igual ao calendário nativo em pt-BR da folha "Data e horário"), título **"Agenda"** / "Prazos dos seus cartões.", **"Hoje"** (`GlassTextButton`) no lugar do "+" do Figma (criar cartão é da etapa 10) e cartões concluídos aparecendo em menta. Tela `AgendaScreen` + `useAgendaViewModel` em `features/calendar`. **Topo:** título, "Hoje" (volta ao dia de hoje na visão em uso) e o `SegmentedControl` Mês/Semana. **Cartão claro com o calendário:** as setas (`PeriodNavigator`, 44pt, "Mês anterior"/"Próxima semana" no VoiceOver, o título é anunciado ao mudar) e a grade do mês (`MonthGrid`, feita pelo app porque o calendário nativo não aceita os mini post-its; dias dos meses vizinhos mais apagados; tocar num deles vai para aquele mês) ou a faixa de 7 dias (`WeekStrip`, com uma bolinha nos dias com prazo). Cada dia com prazo mostra um mini post-it com o horário do primeiro cartão ("10h") no tom do estado do prazo (o mesmo do chip, `deadlineStyle`) e "+N" se houver mais. Todo dia da grade tem a mesma altura (72), com lugar para o número, o post-it e o "+N", para as semanas com prazo não crescerem (correção de 2026-12-04). Dia escolhido em lavanda; hoje com o número em roxo (`primary`; no lavanda, `onSecondary`, porque o `primary` dá 4,24:1 ali; os dois pares entraram no `colors.test.ts`). **Setas:** no mês, o dia escolhido vira o dia 1 (ou hoje, se hoje estiver no mês); na semana, anda 7 dias. Trocar Mês/Semana mantém o dia. **Lista do dia:** "Hoje, segunda · 18 de maio" e "2 cartões"; cada cartão (`AgendaCardRow`) com o horário, o título e "Quadro · Coluna · Alta · 2/3", no tom do estado do prazo, e tocar abre o cartão. **Vazios** (`HighlightPanel` em azul-bebê): "Um dia livre por aqui" e, no mês sem nenhum prazo, "Nada marcado neste mês" no lugar da lista. **Dados:** `agendaRepository.listDueBetween` (cartões com prazo nos dias à vista, sem os arquivados e sem os de pastas arquivadas) + o checklist numa consulta só (`loadAgendaCards`); agrupados pelo dia do prazo no fuso do aparelho (`groupByDay`). Recarrega quando o banco muda e o estado dos prazos acompanha o relógio (`useNow`). Datas compartilhadas foram para `src/utils/date.ts` (`formatWeekday`, `formatDayAndMonth`, `formatMonthAndYear`, `startOfDay`, `startOfMonth`, `isSameMonth`, `addDays`, `isSameDay`, `capitalize`). **Ficou de fora do Figma:** a linha do tempo por hora na Semana e o "Sincronizar com a agenda do celular" no pé da Agenda (este entra na 9.3).
- **Bloco de destaque (`HighlightPanel`, 2026-12-04):** o ícone num quadradinho claro, o título e a frase, centralizados no fundo de um acento e lidos juntos pelo VoiceOver. Substituiu os blocos repetidos do estado vazio de "Meus modelos", da prévia do modelo e do `PermissionSheet` (REGRAS.md, regra 4), e é o estado vazio da Agenda.
- **Campo de texto (2026-11-02):** em foco, só a borda do campo e o ícone ficam em `primary` (sem a moldura em volta do componente).
- **Puxar para excluir coluna (2026-10-29; exclusão de verdade em 2026-11-02):** puxar a coluna para baixo além de `pullToDelete.distance` e segurar `holdMs` (0,5 s) enche um anel vermelho (`alert`) em volta da lixeira, que fica atrás da coluna (`PullToDeleteIndicator`, `usePullToDelete`). Ao completar, abre o alerta nativo "Excluir a coluna?", que conta os cartões ativos e os arquivados da coluna (2026-11-11: antes contava só os ativos, e os arquivados iam embora sem aviso). "Excluir" apaga a coluna e todos os cartões dela, inclusive arquivados (`removeColumnWithCards`, com retrato de cada cartão: etiquetas, checklist e anexos), registra "Exclusão de Coluna" no histórico e mostra o aviso de desfazer. Desfazer recria tudo com os mesmos ids e posições, e o quadro rola até a coluna.
- **Desfazer ao chacoalhar (antecipado na etapa 6.1, 2026-10-29):**
  - Histórico **global** em memória (`features/history/model/historyStore.ts`): toda tela registra a ação com a operação que a desfaz.
  - **Desfazer várias vezes e refazer (2026-10-29):** duas pilhas (até 20 ações). `applyUndo` devolve a operação inversa; desfazer a guarda em "refazer" e refazer a devolve. Uma ação nova limpa o "refazer".
  - **Igual ao "Agitar para Desfazer" do iOS (decisão do autor, 2026-10-29):**
    - Chacoalhar abre o **alerta nativo** (`Alert.alert`): "Desfazer Movimento" com [Desfazer], "Refazer Movimento" com [Refazer], ou as duas opções juntas, sempre com "Cancelar". A regra fica em `shakePrompt.ts`.
    - Nada é desfeito sem confirmação. Sem nada no histórico, chacoalhar não faz nada, e não há aviso depois de desfazer.
    - Nomes das ações no estilo do iOS: `ptBR.history.actions` ("Movimento", "Criação").
  - O chacoalhar vem do acelerômetro (`expo-sensors`), detectado pela função pura `shakeDetector.ts` (valores em `src/constants/shake.ts`) atrás da interface `ShakeService`. O sensor só fica ligado com o app aberto.
  - Respeita o **"Agitar para Desfazer"** do iPhone (Ajustes → Acessibilidade → Toque), lido pelo módulo Expo local `modules/shake-to-undo` (Swift, `UIAccessibility.isShakeToUndoEnabled`). Com ele desligado, chacoalhar não faz nada.
  - Aviso depois de mover (`decideUndoNotice`): na primeira vez, um snackbar ensina o chacoalhar ("Experimente chacoalhar para desfazer a ação", com ícone), sem botão. Quem não pode chacoalhar recebe sempre o snackbar com "Desfazer" (regra 15), que desfaz direto, sem alerta. A primeira vez fica gravada na tabela `preferences`.
  - Um único snackbar global (`features/feedback`), montado no layout raiz.
  - No dev client, o gesto de chacoalhar do menu de desenvolvimento foi desligado no aparelho (Go home → Settings → Menu gestures). O menu abre com três dedos ou `m` no Metro.
- **Preferências (2026-10-29):** tabela `preferences` (chave/valor, migração `0002`) com `preferencesRepository` em `features/settings/model`. Entra em "Apagar todos os meus dados".
- **Idioma do app no iOS (2026-11-21):** o `app.json` declara pt-BR no Info.plist (`CFBundleDevelopmentRegion`, `CFBundleLocalizations` e `CFBundleAllowMixedLocalizations`). Sem isso, as telas do sistema dentro do app (ex.: a câmera, com "Retake"/"Use Photo") apareciam em inglês. Mudou o `app.json`: rodar `npx expo prebuild` e rebuild.
- **Pacotes do Expo alinhados (2026-11-21):** pacote novo do Expo entra com `npx expo install`, e depois `npx expo install --check` deve dizer "Dependencies are up to date". Com o SDK desalinhado (ex.: `expo-file-system` mais novo que o `expo`), o app fechava ao abrir com `Symbol missing` no relatório de crash do iPhone. Corrigido com `npx expo install --fix`, pods reinstalados do zero e rebuild.
- **Estilização: NativeWind 4 + Tailwind 3 (2026-10-27).** `className` é o padrão; `StyleSheet`/`style` só em animação (Reanimated), valores dinâmicos ou bibliotecas sem `className` (REGRAS.md, regra 5). O NativeWind 5 ainda era release candidate na época; reavaliar quando sair estável. Configuração em `mobile/Pinny/`: `tailwind.config.ts` (lê os tokens de `src/theme/`), `src/global.css`, `babel.config.js` e `metro.config.js`.
- **Lint e formatação:** ESLint (`eslint-config-expo` + `eslint-plugin-react-native`) e Prettier, configurados em `mobile/Pinny/eslint.config.js` e `.prettierrc.json`. Rode `npm run lint`, `npm run typecheck` e `npm run format`.
- **Criar cartão (etapa 10.1, decisões do autor em 2026-12-08):** o "Adicionar cartão" (pé da coluna, estado vazio e menu da coluna) abre a folha nativa **"Novo cartão"** (`/card/new?columnId=`, `NewCardScreen` + `useNewCardViewModel`, sobre o `NameSheet`; sem skeleton): o **título** e a linha **"Data e horário"** (`ToggleRow`, desligada); ligada, mostra o campo compacto do iOS com dia e horário, começando amanhã às 9h (`initialDueDate`) com o lembrete padrão de 15 min ("Com lembrete 15 min antes"; mudar o lembrete é no detalhe). "Criar cartão" põe o cartão no fim da coluna, registra "Criação" no histórico (desfazer apaga) e fecha a folha **sem abrir o detalhe**; na primeira vez com lembrete, abre "Ative as notificações" em seguida. O quadro é avisado pelo `cardCreatedSignal` e mostra "Cartão criado, mas escondido pelos filtros" se o filtro ou a busca o esconderem. O cartão de exemplo (`createSampleCard`) saiu. Avisos entre telas usam o `createSignal` (`src/utils/signal.ts`), e a leitura da permissão de notificações é o `useNotificationAccess` (compartilhado com a folha "Data e horário"). O **microfone em destaque** entra na folha com a tela de voz (cheia), que tem a onda, a transcrição e a prévia.
- **Voz e IA (seção 5.7, decisões do autor em 2026-12-08):** tudo **no aparelho, sem backend e sem custo**; nada da fala sai do celular.
  - **Voz → texto:** o reconhecimento de fala do próprio iOS, pela biblioteca da comunidade `expo-speech-recognition` (conferida em 2026-12-08: versão 58.2.0, atualizada em 06/12, acompanha o SDK 58). Transcrição ao vivo, em pt-BR, **no aparelho** (`requiresOnDeviceRecognition` quando o idioma tiver modelo local). Pede microfone e reconhecimento de fala, com a folha de explicação antes (regra 6). O áudio não é gravado em arquivo.
  - **Texto → cartão:** a IA da Apple no aparelho (**Foundation Models**, iOS 26, iPhones com Apple Intelligence), por um **módulo Expo local** em Swift (`modules/`, como o `shake-to-undo`), atrás de uma interface no Model. Recebe a frase, a data e o fuso de agora e os nomes das colunas; devolve título, descrição, data/horário e coluna, validados de novo com o Zod antes da prévia.
  - **Sem Apple Intelligence** (aparelho sem suporte, desligada ou modelo ainda baixando): um **interpretador por regras** no app (datas e horários relativos em pt-BR, ex.: "amanhã às 14h", "sexta que vem"; o resto da frase vira o título). A prévia é a mesma; o usuário confere e edita.
  - Descartadas: transcrição na nuvem, Whisper no aparelho e Claude por backend (Cloudflare Workers). A Claude fica como evolução possível se a precisão no aparelho não bastar.
  - O iPhone de testes do autor tem Apple Intelligence.
- **Tela de voz (etapa 10.2, 2026-12-09; Figma "Voz · Agendamento com IA", node `3:45647`):** o bloco **"Pode falar, eu anoto"** no topo da folha "Novo cartão" (`VoiceInvite`, Figma "Criar por voz") fecha a folha e abre a tela cheia `/card/voice?columnId=` (`VoiceScreen` + `useVoiceViewModel`, sem skeleton: só lê as colunas do quadro). Título "Você fala. Acontece.", o microfone com o halo que respira enquanto ouve (`MicrophoneButton`; tocar de novo para e monta o cartão; o ícone vira o "parar"), a onda sonora de 15 barras que segue o volume da voz na UI thread (`SoundWave`, token `voiceWave`; parada com "Reduzir movimento"), o estado ("Ouvindo…", "Montando o seu cartão…", "Tudo anotado · 0:08") **Depois da fala (pedido do autor, 2026-12-12):** o microfone não parece mais ligado: o halo e a onda somem (a onda sai do layout, para o estado ficar perto do check; ajuste do autor no mesmo dia); enquanto monta, o ícone vira as estrelinhas (`Sparkles`) e o botão não responde ("Já ouvi você. O microfone está desligado."); com a prévia, o círculo fica menta com o check em `mintInk` (4,33:1) e o rótulo "Falar de novo" ("O microfone está desligado. Toque nele para falar de novo."). Estados em `microphoneState` e `voiceStatusHint`, "Você disse" com a transcrição ao vivo e a prévia **"Seu cartão ficou assim"** (`VoicePreviewCard`: título, descrição, prioridade, prazo e "Coluna · Lembrete às 09:45"), com "O Pinny preenche. Você dá a palavra final." e os botões **"Editar"** e **"Confirmar"**. O "Encontrei este cartão… será atualizado" do Figma (atualizar um cartão existente) ficou de fora. **Nada é salvo sem "Confirmar"**; confirmar cria como a folha (`useCreateCard`, compartilhado: lembrete padrão de 15 min se tiver prazo, "Criação" no histórico, aviso ao quadro, folha das notificações na primeira vez). "Editar" fecha a tela e abre a folha "Novo cartão" preenchida (título, prazo, descrição e prioridade ditos; a descrição vira campo e a prioridade um chip). Silêncio: "Não ouvi nada. Toque no microfone para tentar de novo."; sair da tela cancela a escuta. **Escuta:** `speechService` (Model, único que chama o `expo-speech-recognition`): só no aparelho (`requiresOnDeviceRecognition`), em pt-BR, sem gravar o áudio (`recordingOptions.persist: false`), com pontuação. **Tempo de escuta (decisão do autor, 2026-12-12):** a biblioteca para sozinha depois de 3 s sem fala (fixo no código nativo dela), e tocar no microfone sem falar logo já encerrava. Agora a escuta é contínua (`continuous: true`) e o app controla o tempo no `speechService`: **5 s para começar a falar** (`VOICE_START_TIMEOUT_MS`; o autor pediu 10 s e trocou para 5 s no mesmo dia) e, depois que a pessoa fala, **uma pausa de 3 s encerra** (`VOICE_PAUSE_MS`), contada desde o último texto novo: depois da pausa, o iOS ainda manda resultados repetidos por alguns segundos, e eles não adiam o fim. No modo contínuo do iOS 18 ou mais novo, a transcrição recomeça a cada pausa; o `createSpeechTranscript` junta os trechos. **Disponibilidade (corrigido em 2026-12-09):** no iOS, a checagem da biblioteca não é confiável (o `installedLocales` devolve todos os idiomas conhecidos, e o `supportsOnDeviceRecognition` testa o idioma padrão do iPhone, não o pt-BR), então a falha real só chega ao começar a ouvir. Os erros `service-not-allowed` e `language-not-supported` viram `unavailable` (`toSpeechError`): a tela explica como ativar o Ditado e oferece "Escrever o cartão". O `aborted` (o nosso próprio `abort()` ao sair da tela) é ignorado, e todo erro deixa o código e a mensagem do iOS no log (`console.warn`), para diagnosticar no aparelho. **Permissão (regra 6):** só o microfone (o reconhecimento de fala do iOS só é pedido para mandar o áudio à Apple, o que o app não faz). Na primeira vez, a folha **"Fale o seu cartão"** (`/permissions/microphone`, `PermissionSheet`) explica antes do pedido do iOS e avisa a tela pelo `microphonePermissionSignal`; negado, a tela mostra "Microfone desligado para o Pinny" com "Abrir Ajustes" e "Escrever o cartão". Textos do iOS no plugin do `app.json` (pede prebuild e rebuild). **Interpretação, por enquanto só as regras** (`ruleInterpreter`, `spokenDate`, `spokenText` em `features/voice/model`): prazo ("hoje", "amanhã", "depois de amanhã", dia da semana com "que vem", "dia 15 (de maio)", "daqui a 3 dias"; "às 14h", "14:30", "às dez da manhã", "às 3 e meia da tarde", "meio-dia"; "às 3" sem período vira 15h; só o dia = 9h; só o horário = hoje ou amanhã se já passou), prioridade ("prioridade alta/média/baixa", "urgente", "importante"), coluna dita pelo nome ("na coluna Em andamento") e o título (o resto, sem "Me lembra de", "Preciso", "Anota aí que"…). O resultado passa pelo `cardDraftSchema` (Zod). **IA da Apple (etapa 10.3, 2026-12-12):** o módulo Expo local `modules/apple-intelligence` (Swift, `AppleIntelligenceModule` + `CardSuggester`; `FoundationModels` ligado de forma fraca, para o app abrir em iOS antes do 26) usa o modelo do aparelho com **geração guiada** (`@Generable`: título, detalhes, dia `AAAA-MM-DD`, horário `HH:MM`, prioridade e coluna, vazio = não dito) e sempre a resposta mais provável (`samplingMode: .greedy`). Disponível só com Apple Intelligence ligada, o modelo baixado e o português entre os idiomas (`getAvailabilityAsync`). O pedido (`aiPrompt.ts`) traz as instruções, o momento de agora, **o calendário dos próximos 15 dias pronto** (o modelo pequeno erra conta de data; ele só escolhe o dia da lista), as colunas e a frase. A resposta passa pelo Zod (`aiSuggestionSchema`) e por `toCardDraft`: **o dia e o horário que as regras acham valem primeiro, cada um por si**, e a IA completa o que faltar ("no fim do mês"); data inválida ou que já passou = sem prazo; **a IA não inventa prazo (decisão do autor, 2026-12-12):** o dia dela só vale se a frase tiver uma palavra de dia ("amanhã", "sexta", "semana", "dia 15"…), e o horário só com uma palavra de horário ("às 3", "14h", "à noite", "cedo"…), e as instruções mandam deixar vazio o que não foi dito; a coluna só vale se o nome dela foi dito na frase; **a IA não acrescenta palavras (2026-12-12, depois de "picolé" virar "Comprar picolé"):** o título dela só vale se cada palavra (com mais de 2 letras, sem acento) foi dita; senão, vale o título das regras; a descrição com palavra não dita some; descrição igual ao título some. Quem escolhe é o `cardInterpreter` (`aiInterpreter.ts`, `createAiInterpreter`): sem a IA, com erro, resposta fora do formato ou mais de `VOICE_AI_TIMEOUT_MS` (10 s), monta pelas regras. A tela não muda: "Montando o seu cartão…" e a mesma prévia.
- **Automações da coluna (etapa 11, decisões do autor em 2026-12-12; Figma "Pinny · 06 · Automações", node `207:75`):** "Automações" (`wand.and.stars`) no "…" da coluna, depois de Duplicar, abre a tela cheia `/column/[columnId]/automations` (`AutomationsScreen` + `useAutomationsViewModel`, em `features/automations`; topo `ScreenHeader` com "Automações" e "Quadro · Coluna"; **sem skeleton**, decisão do autor). Seguiu a versão "Pinny · 06" (lista com interruptores, grava na hora, sem histórico, como "Personalizar pasta"); a versão antiga "Pequenas ajudas" (node `3:45969`, com "Salvar automações") ficou de fora, e também o "Avisar sobre o prazo" (os lembretes já fazem isso) e o "Adicionar regra" (só há duas regras). **O que é "concluído" (decisão do autor):** a **coluna de concluídos**, o primeiro interruptor da tela ("Os cartões que entram aqui contam como concluídos."). Entrar nela grava o `completedAt` (quem já era concluído mantém a data) e sair dela apaga; ligar a opção numa coluna com cartões já os marca como concluídos (inclusive os arquivados), desligar desmarca. Um cartão criado nela já nasce concluído. Pode haver mais de uma por quadro. Gravado em `columns` (migração `0011`: `is_done`, `auto_check_checklist`, `archive_after_days`). O quadro novo já vem com "Concluídas" como coluna de concluídos (`defaultBoardColumns`), e os modelos prontos também, na última coluna (menos "Viagem"); os modelos salvos guardam as automações de cada coluna (com padrão no `templateContentSchema`, os antigos continuam válidos), e duplicar coluna ou quadro as copia (`automationOf`). **As duas regras só aparecem numa coluna de concluídos** (fora dela, o bloco "Nenhuma regra por aqui", `HighlightPanel`, explica como ligar): **"Marcar checklist"** ("Ao mover um cartão para X.") marca todos os passos ao entrar; **"Arquivar concluídos"** ("Após 7 dias"): ligar começa em 7 (`DEFAULT_ARCHIVE_AFTER_DAYS`), e tocar no texto abre a folha **"Arquivar concluídos após"** (`/column/[columnId]/archive-days`, `ArchiveDaysScreen`), com a roleta nativa do iOS (`Picker` do `@expo/ui` em `pickerStyle('wheel')`, 1 a 30 dias) e "Salvar regra". Embaixo, "Nada é apagado. Encontre os cartões em Arquivados." **Como roda:** a conclusão e o checklist são aplicados no próprio `cardRepository.move`, na mesma transação, só quando o cartão troca de coluna (`applyEnterEffects`), e o `move` devolve o que mudou; `moveCardWithHistory` e `moveCards` põem no histórico a desfeita disso junto com o movimento (`undoEnterEffects`): **um "Desfazer" volta a coluna, a conclusão e os passos desmarcados**, e refazer aplica tudo de novo. Vale para o arraste, "Mover para…", o lote, a pilha e o desarquivar. O arquivamento roda como os lembretes (`AutomationListener` no layout raiz, sobre o `useDataSync`): ao abrir o app, ao voltar do segundo plano e a cada mudança no banco, arquiva os concluídos com `completedAt` mais antigo que os N dias (`archiveExpired`). **Sem histórico e sem aviso (decisão do autor):** o cartão vai para Arquivados, onde dá para desarquivar. Arquivar pela automação não conta como uso da pasta: a marca `activity_at` é guardada e devolvida na mesma transação (os gatilhos da `0010` subiriam a pasta na Início). Só JS: não pede rebuild. **Cartão concluído no quadro (pedido do autor, 2026-12-12):** título riscado (`line-through`) e o post-it a 60% de opacidade (o autor testou 80% e 50% no mesmo dia; com 60%, os textos do cartão ficam abaixo do contraste AA) (`isCompleted` do `BoardCardItem` e do `Card`, também na cópia do arraste, na pilha, na coluna levantada, no quadro só de leitura e nos Arquivados). O leitor de tela já ouve "Concluído" pelo chip do prazo.

### Sugestões de bibliotecas (ainda não decididas)

Pontos de partida para quando cada etapa chegar. Confirme com o autor antes de adotar qualquer um.

- `react-native-reanimated` e `react-native-gesture-handler` para animações e arraste.
- Lista virtualizada para quadros muito grandes: adiada para depois da v1 (seção 10).
- Gerenciamento de estado e persistência local (o app deve funcionar offline).
- Notificações locais para lembretes.
- Acesso ao calendário do aparelho, câmera e galeria.
- Reconhecimento de voz e serviço de IA para interpretar a fala.
- Acelerômetro para o shake to undo.
- Módulos nativos para widgets e Live Activities.

---

## 10. Roadmap (depois da v1)

Funcionalidades já desejadas, mas fora da primeira versão:

- **Pet/mascote fofo** (animal ou robô) que reage às interações do usuário. Ele pode ter o mesmo nome do app.
- **Tema claro/escuro.**
- **Cores e tema personalizáveis**, incluindo cor por coluna.
- **Virtualização do quadro** (adiada em 2026-11-03): montar só os cartões visíveis de cada coluna (mais uma margem), usando as posições absolutas e as alturas que o arraste já calcula, e só as colunas perto da tela (com um espaço do mesmo tamanho no lugar das outras). Alternativa mais simples: paginar a montagem (ex.: 30 cartões por vez, mais ao rolar). Os dados continuam carregados inteiros; só a montagem é limitada. Cuidados: o cartão segurado nunca é desmontado durante o arraste, e o VoiceOver só enxerga o que está montado.
- **Reordenar quadros na tela da pasta** (tirado da etapa 8 em 2026-12-01, decisão do autor): ficaria redundante. O "Fixar na Início" já escolhe os quadros da prévia da Início, e a busca por nome resolve achar um quadro na pasta. O arraste já aparece no quadro kanban, e segurar um quadro abre o menu de contexto, o que entraria em conflito com o gesto.

---

## 11. Orientações para o Claude neste projeto

- **Respeite o escopo da v1.** Não implemente modo escuro, cor por coluna nem o pet, a menos que o autor peça.
- **Priorize a qualidade das animações e gestos.** É o diferencial do app e o que mais conta no portfólio.
- **Código limpo e exemplar.** É um projeto de portfólio: TypeScript bem tipado, componentes reutilizáveis, organização clara de pastas e boas práticas.
- **Centralize só o fundamental em tokens:** cores (com sombras), tipografia e motion. Espaçamento, raio e tamanhos ficam nas classes de cada componente (REGRAS.md, regra 2).
- **Estilize com `className` (NativeWind).** Use `StyleSheet` ou `style` só quando a regra 5 do REGRAS.md permitir.
- **Textos da interface em português do Brasil**, com tom amigável.
- **Pergunte antes de decisões de arquitetura ou bibliotecas** que ainda estão em aberto (seção 9).
- **Siga as regras de privacidade, acessibilidade e conformidade da seção 12** em toda funcionalidade nova. Elas não são opcionais.
- **Mantenha este arquivo atualizado** quando algo novo for decidido.
- **Skeleton loading:** antes de implementar qualquer tela nova que carrega dados, pergunte ao autor se ela vai ter skeleton (lembrete fixo no topo do `todo.md`).
- **Siga a ordem de etapas do `todo.md`.** Antes de começar uma tarefa, veja em que etapa o projeto está. Ao concluir uma tarefa, marque-a com `[x]` e atualize o status da etapa na tabela do topo.

---

## 12. Regras de privacidade, acessibilidade e conformidade

Esta seção adapta ao app uma checklist de 20 pontos de conformidade. Como o projeto é um **app mobile publicado no Brasil**, a referência principal é a **LGPD** (Lei Geral de Proteção de Dados), além das regras da **App Store** e da **Google Play**.

Cada regra indica se vale **agora (v1)**, **quando acontecer** (só se a condição surgir) ou se **não se aplica** ao app.

> Este conteúdo é uma orientação técnica de produto, não aconselhamento jurídico. Antes de publicar nas lojas, revise os textos legais com cuidado.

### Princípio geral: privacidade por padrão

O app deve ser **local-first**: os dados do usuário (quadros, cards, fotos) ficam **no próprio aparelho** por padrão. Qualquer dado que saia do celular precisa de um motivo claro, aviso ao usuário e registro neste arquivo.

---

### Documentos legais

**1. Política de privacidade** — ✅ v1

- Obrigatória para publicar nas duas lojas, ainda mais porque o app acessa microfone, câmera, galeria, calendário e notificações.
- Deve explicar, em linguagem simples e amigável: quais dados são coletados, por quê, onde ficam, com quem são compartilhados (ex.: serviço de IA de voz), por quanto tempo e como apagá-los.
- Precisa estar acessível **dentro do app** (em Configurações) e por um link público (exigido no cadastro das lojas).

**2. Termos de uso** — ✅ v1

- Regras de uso do app, limitações de responsabilidade e, principalmente, o aviso de que a **IA pode interpretar a fala errado** e que o usuário deve conferir o card antes de confirmar.
- Acessível em Configurações.

**3. Política de reembolso** — ⏳ quando acontecer

- Só será necessária se o app tiver compras ou assinaturas.
- Nesse caso, reembolsos seguem as regras da App Store e da Google Play, e o app deve explicar isso claramente.

**4. Política de cookies** — 🚫 não se aplica ao app

- Apps nativos não usam cookies. Só passa a valer se houver um **site ou landing page** do app com analytics. Nesse caso, o site precisa da política.

---

### Consentimento e coleta de dados

**5. Banner de consentimento de cookies** — 🔁 adaptado para mobile

- O equivalente mobile é o **pedido de permissão de rastreamento**.
- Se algum dia houver analytics ou SDK que rastreie o usuário, no iOS é obrigatório o pedido de **App Tracking Transparency (ATT)**, e na LGPD o consentimento deve ser livre e opcional.
- Na v1, o ideal é **não rastrear** o usuário, e assim não precisar de nada disso.

**6. Consentimento nos formulários e permissões** — ✅ v1 (muito importante)

- Peça cada permissão **só no momento em que ela for necessária** (*just-in-time*), nunca tudo na abertura do app:
  - **Microfone e reconhecimento de voz:** ao tocar no botão de voz pela primeira vez.
  - **Câmera / galeria:** ao adicionar a primeira foto em um card.
  - **Calendário:** ao ativar o toggle de sincronização.
  - **Notificações:** ao criar o primeiro card com lembrete.
- Antes do pedido do sistema, mostre uma **tela curta e amigável explicando o porquê** da permissão.
- Se o usuário negar, o app **continua funcionando** sem aquela função e explica como reativar nas configurações do celular. Nunca bloqueie o app por uma permissão negada.
- Os textos de permissão (`NSMicrophoneUsageDescription`, `NSCameraUsageDescription`, `NSCalendarsUsageDescription` etc. no iOS) devem ser claros, específicos e em português.
- Sincronização com o calendário e envio de voz para IA começam **desligados** e só funcionam após ação do usuário.

**7. Sem dados desnecessários** — ✅ v1

- Colete apenas o mínimo necessário para cada função.
- A v1 **não precisa de conta, e-mail ou login**. Não peça.
- **Exceção decidida em 2026-10-28:** na primeira abertura, o app pede um **nome ou apelido** para a saudação ("Oi, Enzo"). Ele fica **só no aparelho**, nunca sai dele, e entra em "Apagar todos os meus dados". Por enquanto o nome está fixo ("Enzo") no `useHomeViewModel`; a tela de primeira abertura foi adiada para a etapa 12 do `todo.md`. Lembrar de citar esse dado na política de privacidade.
- Áudio de voz: envie para processamento apenas o necessário e **não guarde a gravação** depois que o card for criado.
- Fotos anexadas ficam no armazenamento local do app. Remova metadados sensíveis (ex.: localização GPS do EXIF) quando possível.
- Leia do calendário do celular apenas o necessário para a sincronização.

**8. Auditar SDKs de terceiros** — ✅ v1

- Mantenha nesta seção uma lista de **toda biblioteca ou serviço externo que acesse dados do usuário** (IA de voz, reconhecimento de fala, analytics, crash reporting etc.), com: o que coleta, para onde envia e por quê.
- Prefira bibliotecas sem coleta de dados. Antes de adicionar uma dependência nova, verifique se ela envia dados para fora.
- Essa lista é a base para preencher os **"Rótulos de privacidade" da App Store** e a seção **"Segurança dos dados" da Google Play**, que precisam ser fiéis ao que o app realmente faz.
- Desde iOS 17, inclua o **Privacy Manifest** (`PrivacyInfo.xcprivacy`) e confira se as bibliotecas usadas também têm o seu.

| SDK / serviço | Dados acessados | Enviado para | Motivo |
|---|---|---|---|
| `expo-sqlite` + `drizzle-orm` | Quadros, cartões, etiquetas, checklist e registros de anexos | Nada sai do aparelho (banco local `pinny.db`) | Persistência local-first |
| `expo-crypto` | Nenhum dado do usuário (só gera IDs aleatórios) | — | IDs únicos |
| `lucide-react-native`, `react-native-svg`, `expo-glass-effect`, `expo-haptics`, `@expo/ui`, `nativewind`, `zod`, `drizzle-zod` | Nenhum | — | Interface e validação |
| `expo-sensors` (acelerômetro) e o módulo local `shake-to-undo` | Movimento do aparelho, só para detectar o chacoalhar, e a opção "Agitar para Desfazer" do iOS | Nada sai do aparelho; nada é gravado | Desfazer ao chacoalhar |
| `expo-image-picker` | Câmera (com permissão, pedida no primeiro uso) e as fotos que o usuário escolhe na galeria (sem permissão: PHPicker) | Nada sai do aparelho | Anexar fotos aos cartões |
| `expo-notifications` | Título do cartão, prazo e nome do quadro, só para montar o lembrete; permissão de notificações (pedida na primeira vez que um prazo é salvo com lembrete) | Nada sai do aparelho: só notificações locais, sem push (`enableRemoteNotifications: false`) | Lembretes dos cartões |
| `expo-calendar` | Escreve os prazos num calendário "Pinny" do iPhone e, só com "Mostrar eventos do celular" ligado, lê os eventos dos calendários que o usuário escolher para mostrar na Agenda (permissão pedida ao ligar uma das duas opções) | Nada sai do aparelho: os eventos lidos não são guardados; o calendário "Pinny" fica no próprio aparelho (o iCloud do usuário pode sincronizá-lo, como qualquer calendário dele) | Sincronização com a agenda do celular e eventos do celular na Agenda |
| `expo-image-manipulator`, `expo-file-system` | As fotos escolhidas: regravadas sem EXIF (sem localização), reduzidas e guardadas na pasta do app | Nada sai do aparelho | Anexos e miniaturas |
| `expo-speech-recognition` | Microfone (permissão pedida na primeira vez que a tela de voz abre), só enquanto o usuário fala um cartão | Nada sai do aparelho: o reconhecimento roda no iPhone (`requiresOnDeviceRecognition`), o áudio não é gravado e a transcrição só vira a prévia do cartão | Criar o cartão falando |
| Foundation Models da Apple (módulo local `apple-intelligence`) | A frase transcrita e os nomes das colunas do quadro, só para montar a prévia do cartão | Nada sai do aparelho: o modelo roda no iPhone (Apple Intelligence), sem nuvem; nada é guardado | Preencher o cartão falado |

---

### Design honesto

**9. Sem dark patterns** — ✅ v1

- Combina com o tom amigável do app. É proibido:
  - Pedidos de permissão ou avaliação insistentes ou enganosos.
  - Botões de "recusar" escondidos, apagados ou com texto que culpe o usuário ("Não, prefiro ficar desorganizado").
  - Notificações manipuladoras para forçar o uso.
  - Dificultar apagar dados ou desativar funções.
- Ações destrutivas (excluir coluna, quadro ou pasta) pedem confirmação clara e, sempre que possível, permitem desfazer (ver shake to undo).

**10. Sem taxas escondidas** — ⏳ quando acontecer

- Se houver monetização, o preço e o que está incluso devem aparecer **antes** da compra.
- Atenção especial à **IA de voz**: se ela gerar custo e for limitada ou paga, isso deve ficar claro desde o início, nunca revelado depois.

**11. Sem avaliações falsas** — ✅ v1

- Nada de depoimentos inventados na página da loja, no site ou no portfólio.
- Pedidos de avaliação devem usar a API oficial (`SKStoreReviewController` no iOS e In-App Review no Android), no máximo de vez em quando, e nunca oferecer recompensa em troca de nota.

**12. Sem afirmações sem comprovação** — ✅ v1

- Na descrição da loja, no README e no portfólio, não prometa o que o app não faz.
- Exemplos a evitar: "100% seguro", "a IA nunca erra", "seus dados nunca saem do celular" (falso se o áudio vai para um serviço externo).
- Descreva os recursos de forma precisa.

---

### Acessibilidade

O diferencial do app é o arraste de cards, que por natureza **não é acessível** para quem usa leitor de tela ou tem dificuldade motora. Por isso, acessibilidade é prioridade, não detalhe.

**13. Texto alternativo** — ✅ v1

- Todo elemento interativo e toda imagem relevante precisam de `accessibilityLabel` (e, quando útil, `accessibilityHint` e `accessibilityRole`).
- Cards devem ser lidos de forma completa. Exemplo: "Card Estudar para a prova, prioridade alta, prazo amanhã às 14h, 2 de 5 subtarefas concluídas".
- Fotos anexadas: permitir uma legenda ou usar um rótulo descritivo.
- Ilustrações puramente decorativas devem ser ocultadas do leitor de tela.

**14. Contraste de cores** — ✅ v1 (risco alto com a paleta pastel)

- Siga o **WCAG 2.1 AA**: contraste mínimo de **4.5:1** para texto normal e **3:1** para texto grande, ícones e bordas importantes.
- Use tons escuros para textos sobre fundos pastéis.
- Etiquetas coloridas, prioridades e estados de prazo **não podem depender só de cor**. Sempre combine com texto, ícone ou forma (ex.: prazo vencido tem ícone e texto, não só uma borda colorida).
- Verifique o contraste dos tokens de cor assim que forem definidos.

**15. Navegação acessível** — 🔁 adaptado para mobile

- No mobile, o equivalente da navegação por teclado é o suporte a **VoiceOver (iOS) e TalkBack (Android)**, além de teclados externos e controle por botão.
- **Obrigatório:** toda ação feita por gesto precisa de uma alternativa sem gesto:
  - Arrastar card → ação **"Mover para..."** (escolher coluna e posição) no menu do card e como `accessibilityActions`.
  - Reordenar colunas → opções "Mover para a esquerda / direita".
  - Seleção em lote → modo de seleção acessível por botões.
  - Shake to undo → botão ou aviso com **"Desfazer"** visível (ex.: snackbar). O gesto de chacoalhar deve poder ser desativado.
- Ordem de foco lógica, áreas de toque de no mínimo **44×44pt (iOS) / 48×48dp (Android)**.
- Respeitar o **tamanho de fonte do sistema** (Dynamic Type) sem quebrar o layout.
- Respeitar a opção **"Reduzir movimento"**: suavizar ou desligar animações não essenciais, como inclinação de cards e ondas sonoras.

---

### Transparência e públicos específicos

**16. Dados do responsável pelo app** — ✅ v1

- Na loja e dentro do app (tela "Sobre", em Configurações): nome do desenvolvedor, e-mail de contato para suporte e privacidade, e versão do app.
- A LGPD exige um canal para o titular exercer seus direitos. Esse e-mail cumpre esse papel.

**17. Consentimento de idade para dados de crianças** — ✅ v1 (cuidado com o estilo fofo)

- O visual fofo e pastel pode atrair crianças, mas o app é voltado a **público geral**, não infantil.
- Defina a **classificação etária** corretamente nas lojas e **não** cadastre o app como infantil (isso traz regras bem mais rígidas).
- Pela LGPD, dados de crianças exigem consentimento de um dos pais. Como a v1 não coleta dados pessoais em servidor, o risco é baixo. Mas, se o app passar a ter contas ou enviar dados, avalie um aviso de idade.
- O pet/mascote (futuro) reforça esse ponto. Revise esta regra quando ele entrar.

**18. Link de descadastro em e-mails** — ⏳ quando acontecer

- A v1 não envia e-mails.
- Equivalente atual: **notificações**. O usuário deve conseguir desativar lembretes e qualquer tipo de notificação facilmente, nas Configurações do app.
- Se no futuro houver e-mails (ex.: newsletter), todos precisam de link de descadastro de um clique.

**19. Licença de fontes e imagens** — ✅ v1

- A Nunito (fonte do app) é distribuída pela licença **SIL Open Font License**, que permite uso em apps. Mantenha o arquivo de licença junto à fonte no projeto.
- Ícones, ilustrações dos estados vazios e templates: use apenas material próprio, gerado com direitos claros ou com licença que permita uso comercial. Registre a origem de cada pacote.
- Ilustrações geradas por IA (incluindo pelo Figma): confira os termos de uso da ferramenta.
- **Fotos de exemplo** em `mobile/Pinny/assets/images/samples/` (`desk-proposal.jpg`, `desk-references.jpg`): vêm do Figma do projeto, geradas pela IA do Figma. Uso só na galeria de desenvolvimento; **não podem ir para a versão publicada** sem conferir os termos da ferramenta.
- Crie uma tela de **"Licenças de código aberto"** em Configurações listando as bibliotecas usadas.

**20. Pedido de exclusão de dados** — ✅ v1

- Em Configurações, opção **"Apagar todos os meus dados"**, com confirmação clara, que remove quadros, cards, fotos, histórico e preferências.
- Ao desativar a sincronização com o calendário, oferecer remover os eventos que o app criou.
- Se no futuro houver contas: a App Store exige **exclusão de conta dentro do app**, e a Google Play exige também um **link externo** para pedir a exclusão. A LGPD garante ao usuário o direito de pedir a exclusão dos seus dados.
- Opcional e bem-visto: **exportar os dados** (ex.: JSON) antes de apagar, atendendo ao direito de portabilidade da LGPD.

---

### Resumo: o que entra nas telas por causa desta seção

- **Configurações** ganha: Política de privacidade, Termos de uso, Sobre (contato e versão), Licenças de código aberto, Notificações (desativar), Desfazer ao chacoalhar (desativar), Exportar dados e Apagar todos os meus dados.
- **Telas de explicação de permissão** antes de microfone, câmera/galeria, calendário e notificações.
- **Menu do card** com a ação "Mover para...".
- **Snackbar de "Desfazer"** após ações importantes.

### Checklist antes de publicar

- [ ] Política de privacidade e termos de uso publicados e linkados no app e nas lojas
- [ ] Rótulos de privacidade (App Store), Segurança dos dados (Google Play) e Privacy Manifest preenchidos de acordo com a tabela de SDKs
- [ ] Todas as permissões pedidas no momento certo, com explicação, e o app funciona se forem negadas
- [ ] Contraste AA conferido em todos os tokens de cor
- [ ] Fluxos principais testados com VoiceOver e TalkBack, incluindo "Mover para..."
- [ ] Fonte grande do sistema e "Reduzir movimento" testados
- [ ] Classificação etária definida
- [ ] Licenças de fontes, ícones e ilustrações registradas
- [ ] "Apagar todos os meus dados" funcionando
- [ ] Descrição da loja revisada, sem promessas exageradas

---

## 13. Ferramentas de desenvolvimento

### ECC (Everything Claude Code)

- Instalado em **2026-10-26**, versão **2.2.3**, só neste projeto (`Pinny/.claude/`), com o perfil **core** e hooks `standard` (`npx ecc-universal@2.2.3 install --target claude-project --profile core --enable-hooks`).
- **A `/.claude/` é local e fica fora do git** (`.gitignore`), para a versão enxugada do ECC não ir para o GitHub. Ela foi removida também do histórico (reescrito em 2026-10-26). O `mobile/Pinny/.claude/settings.json` é do template do Expo e continua versionado.
- **Regras mantidas** em `.claude/rules/ecc/`: `common`, `typescript`, `react-native`, `swift` e `kotlin` (as duas últimas só carregam em arquivos `.swift`/`.kt`, para a etapa 13).
- **Removidas por conflito com este projeto:** `common/agents.md` (disparava agents automaticamente e aumentava o custo), `common/development-workflow.md` e `common/patterns.md` (pesquisa no GitHub e clonar projetos-base antes de codar), `typescript/testing.md` (Playwright, que é para web) e `react-native/production-readiness.md` (Sentry e analytics obrigatórios, o que contraria a seção 12). Também saíram as regras das linguagens que o app não usa, incluindo `web` e `react`.
- **Prioridade:** em caso de conflito, **`REGRAS.md` e este `CLAUDE.md` vencem as regras do ECC**. Exemplos: o limite de ~200 linhas do REGRAS.md vale em vez do de 400/800; TDD e cobertura de 80% do `common/testing.md` são recomendações, não obrigações; a "tela clara e escura" do `react-native/accessibility.md` não se aplica (v1 só tem tema claro).
- **Aprendizado contínuo (continuous-learning-v2):** observa as sessões e cria "instincts" a partir das correções do autor. Os dados ficam locais, em `~/.local/share/ecc-homunculus/`. A análise roda com o Haiku via CLI `claude` a cada 5 minutos.
- Ao atualizar ou reinstalar o ECC, as regras removidas voltam. Repita a limpeza acima.
- **Enxugamento (2026-10-26):** o `/context` mediu ~20,5 mil tokens do ECC por mensagem (agents 5,9k, skills/commands ~7,7k, regras ~6,9k), o dobro da estimativa. Foram removidos:
  - **43 agents** de outras linguagens/áreas (C++, C#, F#, Dart/Flutter, Django, FastAPI, Python, PyTorch, ML, RAG, Go, Java, Rust, PHP, Vue, HarmonyOS, React web, Postgres, rede, homelab, saúde, marketing, SEO, chief-of-staff, opensource-*, gan-*, e2e-runner, agent-evaluator, harness-optimizer, loop-operator, spec-miner).
  - **44 commands** (cpp/go/rust/flutter/python/fastapi/vue, react-build, epic-*, jira, pm2, setup-pm, marketing, model-route, multi-*, orch-*, gan-*, santa-loop, auto-update, plan-canvas). O `gradle-build` ficou (Android do RN).
  - **17 skills** (continuous-learning v1, windows-desktop-e2e, browser-qa, e2e-testing, codehealth-mcp, repo-scan, council-multi-model, santa-method, dev-team, eval-harness, loop-design-check, skill-comply, delivery-gate, growth-log, unified-memory, inherit-legacy-style, plankton-code-quality).
  - **3 regras**: `rules/ecc/README.md` (manual de instalação), `common/performance.md` e `common/hooks.md`.
  - Ficaram 25 agents, 50 commands e 31 skills. Para restaurar algum, copie-o da instalação original do `npx ecc-universal@2.2.3` (o histórico do git não tem mais a `.claude`).
- **Reinstalar ou levar para outro projeto:** use o repositório privado [`EnzoFelyx/ecc-rn-setup`](https://github.com/EnzoFelyx/ecc-rn-setup). O `./install.sh <projeto>` reproduz esta instalação: perfil core, as 224 remoções, GateGuard desligado, observer ligado, `CLAUDE_PLUGIN_ROOT` e `/.claude/` no `.gitignore`. O `./export-instincts.sh <projeto>` faz backup dos instincts.
  - **Depois do enxugamento** (`/context` de 2026-10-26): ~11,9 mil tokens do ECC por mensagem (agents 2k, skills ~3,5k, commands ~2,6k, regras ~3,8k), uma queda de ~42%. As regras de `typescript`, `react-native`, `swift` e `kotlin` não carregam sem arquivos desses tipos. Para comparar: `CLAUDE.md` + `REGRAS.md` somam ~18,2 mil.
- O `npx ecc-universal@2.2.3 doctor` acusa `missing-managed-files` por causa das regras e dos itens removidos acima e `drifted-managed-files` por causa do `env` no `settings.json`. **É esperado**, não é erro.
- **GateGuard desligado** via `env.ECC_DISABLED_HOOKS` no `.claude/settings.json` (gastava tokens exigindo "fatos" antes de cada Bash/edição).
- **`env.CLAUDE_PLUGIN_ROOT`** no `.claude/settings.json` aponta para `Pinny/.claude`. Sem ele, `/instinct-status`, `/promote`, `/evolve`, `/prune`, `/projects` e `/skill-health` procuram o ECC em `~/.claude` e falham. O caminho é absoluto: se a pasta do projeto mudar de lugar, atualize-o.
- O observer chama `claude` pelo PATH. A CLI fica em `~/.local/bin`, que não está no PATH do VS Code, por isso existe o link `/opt/homebrew/bin/claude → ~/.local/bin/claude`.
- O aprendizado só separa por projeto dentro de um **repositório git**. O ID do Pinny no homunculus é `5f5ce44e3be0` (hash do remote do GitHub).

### Repositório git

- **Monorepo único na raiz** (`Pinny/`), com remote `https://github.com/EnzoFelyx/Pinny.git` e branch `main`. Decidido em 2026-10-26.
- `mobile/Pinny` não pode ter `.git` próprio: um repositório aninhado divide o versionamento e os instincts do ECC.
- `.gitignore` geral na raiz; cada pacote mantém o seu (ex.: `mobile/Pinny/.gitignore`, do Expo).
- **Etapa 6R (Refac / Perform), decisão de 2026-11-10:** a refatoração dos arquivos acima de ~200 linhas e as medições de desempenho em build de release ficam numa branch própria, separada da `feat/kanban-board`. Antes de refatorar cada arquivo, perguntar ao autor se vale a pena ou se fica como está por causa do desempenho (ver `todo.md`).
