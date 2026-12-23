# CLAUDE.md — Contexto do projeto

> Este arquivo é o **índice** do projeto: o essencial fica aqui, e o resto em `docs/`, por assunto.
> **Leia só os arquivos de `docs/` que a tarefa usa** (veja o mapa abaixo). Não leia a pasta inteira.
> Decisão nova vai para o arquivo do tema em `docs/decisoes/`, com data. Se nenhum servir, crie um e inclua no mapa.

## ⚠️ Regras de código obrigatórias

Antes de escrever, alterar ou revisar qualquer código, siga as regras do arquivo abaixo (MVVM, cores centralizadas, nada de cor hardcoded, zero duplicidade e boas práticas):

@REGRAS.md

---

## 1. Visão geral

App mobile de **organização pessoal no estilo quadro kanban** (parecido com o Trello), pensado como um **mural de post-its amigável**.

É o **projeto de portfólio** do autor, um desenvolvedor mobile focado em **React Native + TypeScript**. Por isso, o app precisa mostrar domínio de React Native **do básico ao avançado**, usando as principais tendências do mercado mobile. **Não será publicado nas lojas** (decisão do autor, 2026-12-22).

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
- Se um dia for publicado, **confira manualmente a disponibilidade na App Store e na Play Store**. Se houver conflito, variações possíveis: **Pinny Board**, **Pinny Notas**, **Pinni** ou **Pinnie**.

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

## Mapa dos arquivos de contexto

As seções que saíram daqui mantêm o número antigo; "seção 12 do CLAUDE.md" continua valendo e fica no arquivo indicado.

| Seção | Arquivo | Leia quando |
|---|---|---|
| 9 (decisões) | aqui + `docs/decisoes/<tema>.md` | ver a lista na seção 9 |
| 4 e 7 | `docs/contexto/identidade-visual.md` | telas, cores, tipografia, ícones, cartões e componentes base |
| 5 e 6 | `docs/contexto/funcionalidades.md` | o que cada funcionalidade e tela da v1 deve fazer |
| 8 | `docs/contexto/figma.md` | qualquer etapa de tela: arquivo, nodes e seção do Figma de cada etapa |
| 8 (etapa 12) | `docs/contexto/etapa-12-ajustes.md` | só ao mexer nessas telas: telas de Ajustes e Primeiro acesso, lidas do Figma |
| 8 (etapa 13) | `docs/contexto/etapa-13-live-activity.md` | só na etapa 13: Live Activity na tela bloqueada |
| 10 | `docs/contexto/roadmap.md` | ao pensar em algo fora da v1 |
| 12 | `docs/contexto/privacidade.md` | toda funcionalidade nova que coleta dado, pede permissão, usa SDK ou mexe em acessibilidade; antes de publicar |

---

## 9. Stack técnica

### Decidido

- **React Native + TypeScript.**
- **Expo com dev client** (por causa dos módulos nativos: widgets, Live Activities etc.). Não usar React Native CLI puro nem Expo Go.
- **Arquitetura MVVM**, com cores centralizadas e reutilização de componentes. Detalhes no `REGRAS.md`.
- **Fonte:** Nunito.
- **Bibliotecas:** serão escolhidas e instaladas **conforme a necessidade de cada etapa**, não todas de uma vez. Não instale bibliotecas antecipadamente. Ao chegar numa etapa que precise de uma, proponha a opção e confirme com o autor antes de instalar.
- **iOS first (2026-10-27):** o desenvolvimento e os testes manuais são feitos só no iOS por enquanto. O Android volta quando o autor pedir; até lá, não gere a pasta `android/` nem teste nele.
- **Pacotes do Expo alinhados (2026-11-21):** pacote novo do Expo entra com `npx expo install`, e depois `npx expo install --check` deve dizer "Dependencies are up to date". Com o SDK desalinhado (ex.: `expo-file-system` mais novo que o `expo`), o app fechava ao abrir com `Symbol missing` no relatório de crash do iPhone. Corrigido com `npx expo install --fix`, pods reinstalados do zero e rebuild.
- **Estilização: NativeWind 4 + Tailwind 3 (2026-10-27).** `className` é o padrão; `StyleSheet`/`style` só em animação (Reanimated), valores dinâmicos ou bibliotecas sem `className` (REGRAS.md, regra 5). O NativeWind 5 ainda era release candidate na época; reavaliar quando sair estável. Configuração em `mobile/Pinny/`: `tailwind.config.ts` (lê os tokens de `src/theme/`), `src/global.css`, `babel.config.js` e `metro.config.js`.
- **Lint e formatação:** ESLint (`eslint-config-expo` + `eslint-plugin-react-native`) e Prettier, configurados em `mobile/Pinny/eslint.config.js` e `.prettierrc.json`. Rode `npm run lint`, `npm run typecheck` e `npm run format`.

#### Decisões por tema (leia só o da etapa)

- `docs/decisoes/testes.md`: ao escrever ou rodar testes, mocks, cobertura e CI.
- `docs/decisoes/componentes.md`: ao mexer em ícones, cartão, coluna, toggle, campo de texto ou bloco de destaque.
- `docs/decisoes/dados.md`: ao mexer no banco (Drizzle, SQLite, Zod), ordenação, histórico, preferências e idioma do iOS.
- `docs/decisoes/navegacao.md`: ao criar tela, folha, aba ou rota (Native Tabs, openRoute, Stack).
- `docs/decisoes/quadro.md`: ao mexer no quadro: arraste, colunas, menu, filtro, busca, seleção, arquivados e desempenho.
- `docs/decisoes/pastas-e-modelos.md`: ao mexer na Início, pastas, criar/fixar/arquivar quadro e modelos.
- `docs/decisoes/cartao.md`: ao mexer no detalhe do cartão: prioridade, etiquetas, prazo, checklist e fotos.
- `docs/decisoes/lembretes-e-agenda.md`: ao mexer em notificações, agenda ou calendário do iPhone.
- `docs/decisoes/desfazer.md`: ao mexer no histórico, desfazer/refazer ou snackbar.
- `docs/decisoes/voz.md`: ao mexer em criar cartão, voz ou IA no aparelho.
- `docs/decisoes/automacoes.md`: ao mexer nas automações.
- `docs/decisoes/live-activity.md`: ao mexer na Live Activity (tela bloqueada e Dynamic Island), na extensão WidgetKit ou no config plugin dela.
- `docs/decisoes/web.md`: ao mexer na versão web (demonstração do portfólio), em arquivos `.web.ts(x)`, `src/web/` ou `metro.config.js`.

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

## 11. Orientações para o Claude neste projeto

- **Leia só o que a tarefa usa.** Este arquivo é o índice; abra em `docs/` apenas os arquivos do mapa ligados à etapa.
- **Respeite o escopo da v1.** Não implemente modo escuro, cor por coluna nem o pet, a menos que o autor peça.
- **Priorize a qualidade das animações e gestos.** É o diferencial do app e o que mais conta no portfólio.
- **Código limpo e exemplar.** É um projeto de portfólio: TypeScript bem tipado, componentes reutilizáveis, organização clara de pastas e boas práticas.
- **Centralize só o fundamental em tokens:** cores (com sombras), tipografia e motion. Espaçamento, raio e tamanhos ficam nas classes de cada componente (REGRAS.md, regra 2).
- **Estilize com `className` (NativeWind).** Use `StyleSheet` ou `style` só quando a regra 5 do REGRAS.md permitir.
- **Textos da interface em português do Brasil**, com tom amigável.
- **Pergunte antes de decisões de arquitetura ou bibliotecas** que ainda estão em aberto (seção 9).
- **Siga as regras de privacidade, acessibilidade e conformidade da seção 12** em toda funcionalidade nova. Elas não são opcionais.
- **Mantenha a documentação atualizada:** decisão nova vai para o arquivo do tema em `docs/decisoes/` (ou `docs/contexto/`), com data; aqui fica só o que vale para todo o projeto.
- **Skeleton loading:** antes de implementar qualquer tela nova que carrega dados, pergunte ao autor se ela vai ter skeleton (lembrete fixo no topo do `todo.md`).
- **Siga a ordem de etapas do `todo.md`.** Antes de começar uma tarefa, veja em que etapa o projeto está. Ao concluir uma tarefa, marque-a com `[x]` e atualize o status da etapa na tabela do topo.

---

## 13. Ferramentas de desenvolvimento

### Agentes e regras (SuperOrion)

- Agentes, skills e referências vêm do repositório privado `superorion` (`claude-context/`). O ECC, instalado em 2026-10-26, foi removido em 2026-12-22 (decisão do autor). Não reinstale.
- **A `/.claude/` da raiz é local e fica fora do git.** O `mobile/Pinny/.claude/settings.json` é do template do Expo e continua versionado.
- **Prioridade:** `REGRAS.md` e este `CLAUDE.md` vencem as regras do SuperOrion. Exemplos: TDD e meta de cobertura são recomendações, não obrigações; conferir tela clara e escura não se aplica (a v1 só tem tema claro); nada de Sentry nem analytics obrigatórios (seção 12).

### Repositório git

- **Monorepo único na raiz** (`Pinny/`), com remote `https://github.com/EnzoFelyx/Pinny.git` e branch `main`. Decidido em 2026-10-26.
- `mobile/Pinny` não pode ter `.git` próprio: um repositório aninhado divide o versionamento.
- `.gitignore` geral na raiz; cada pacote mantém o seu (ex.: `mobile/Pinny/.gitignore`, do Expo).
- **Etapa 6R (Refac / Perform), decisão de 2026-11-10:** a refatoração dos arquivos acima de ~200 linhas e as medições de desempenho em build de release ficam numa branch própria, separada da `feat/kanban-board`. Antes de refatorar cada arquivo, perguntar ao autor se vale a pena ou se fica como está por causa do desempenho (ver `todo.md`).
