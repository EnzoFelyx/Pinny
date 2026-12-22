# Pinny

[![CI](https://github.com/EnzoFelyx/Pinny/actions/workflows/ci.yml/badge.svg)](https://github.com/EnzoFelyx/Pinny/actions/workflows/ci.yml)

Organização pessoal no estilo quadro kanban, pensada como um mural de post-its amigável. É um projeto de portfólio: o foco é mostrar React Native com TypeScript do básico ao avançado, com atenção especial ao arraste de cartões, às animações e à acessibilidade.

> O app não será publicado nas lojas. Roda em **iOS** (simulador ou iPhone, com _development build_). O Android ficou fora desta versão.

## O que o app faz

- **Quadros, colunas e cartões** com arraste fluido de cartões e colunas (Reanimated + Gesture Handler, na UI thread), seleção em lote e alternativas sem gesto para cada arraste.
- **Pastas, modelos e busca:** pastas com cor e ícone, quadros fixados na Início, modelos prontos e modelos salvos a partir dos seus quadros.
- **Cartão completo:** prioridade, etiquetas, prazo com lembrete, checklist e fotos (regravadas sem localização, com miniaturas).
- **Agenda** mensal e semanal com os prazos dos cartões, sincronização opcional com um calendário "Pinny" no iPhone e eventos do iPhone só para ver.
- **Criar cartão falando:** reconhecimento de voz e Apple Intelligence rodando no aparelho (precisa de um iPhone compatível).
- **Live Activity** na tela bloqueada e na Dynamic Island para cartões com prazo próximo.
- **Desfazer e refazer** em qualquer ação (inclusive chacoalhando o celular) e **automações** por coluna.
- **Dados só no aparelho:** nada de conta, servidor ou analytics. Exportar e apagar tudo ficam em Ajustes.

## Telas

Os prints vêm dos fluxos de ponta a ponta (`takeScreenshot` do Maestro, veja abaixo) e ficam em `~/.maestro/tests/` depois de cada rodada.

## Arquitetura

O app segue **MVVM**, com pastas por feature em `src/features/<feature>/`:

| Camada        | Pasta        | Papel                                                                                    |
| ------------- | ------------ | ---------------------------------------------------------------------------------------- |
| **Model**     | `model/`     | Tipos, repositórios, serviços atrás de interfaces e regras em funções puras, sem UI.     |
| **ViewModel** | `viewmodel/` | Hook `useXxxViewModel`: estado da tela e ações com nome de intenção; devolve dados prontos. |
| **View**      | `view/`      | Só renderiza o que o ViewModel entrega e repassa os eventos.                             |

Outras pastas: `src/components/` (biblioteca compartilhada), `src/theme/` (cores, tipografia e motion, os únicos tokens), `src/i18n/` (todos os textos em pt-BR), `src/db/` (SQLite + Drizzle) e `src/app/` (rotas do Expo Router).

As regras completas estão no [`REGRAS.md`](../../REGRAS.md).

## Decisões técnicas

- **Expo com development build** (não Expo Go), por causa dos módulos nativos: Live Activity, voz, Apple Intelligence e chacoalhar para desfazer.
- **Estilo com NativeWind**; `style` só em animação, valores calculados em tempo de execução e bibliotecas sem `className`. Nenhuma cor fora de `src/theme/colors.ts` (o lint barra cor solta).
- **Local-first:** SQLite (`expo-sqlite`) com Drizzle e validação com Zod. O banco guarda caminhos relativos dos anexos, porque o caminho absoluto do app muda a cada atualização no iOS.
- **Desempenho do quadro:** arraste e gestos em worklets; a lista não é virtualizada. A meta é ficar fluido até cerca de 300 cartões por quadro.
- **Skeleton loading** nas telas que carregam dados (quadro, pasta, Início, Modelos, Agenda e Busca), com a faixa de brilho na UI thread e parada com "Reduzir movimento".
- **Acessibilidade:** rótulos e papéis em todos os controles, área de toque mínima, alternativa sem gesto para cada arraste e respeito a "Reduzir movimento". A fonte do sistema escala sem limite artificial.
- **Histórico de decisões:** uma por tema, com data, em [`docs/decisoes/`](../../docs/decisoes).

## Como rodar

Pré-requisitos: Node, Xcode e um simulador do iOS.

```bash
npm install
npx expo run:ios          # primeira vez: gera e instala o development build
npx expo start --dev-client
```

Depois da primeira instalação, basta `npx expo start --dev-client`.

## Qualidade

```bash
npm run lint
npm run typecheck
npm test
npm run test:coverage
```

Os testes (Jest e React Native Testing Library) cobrem os Models e os ViewModels com banco SQLite real em memória; só serviços do sistema (notificações, calendário, câmera) são trocados por mocks, pelas interfaces do Model.

### Testes de ponta a ponta (Maestro)

Os fluxos em [`.maestro/`](.maestro) rodam no simulador do iOS e cobrem primeiro acesso, Ajustes, quadro e cartão, agenda, modelos, busca, base populada e "Apagar todos os meus dados" com foto, lembrete e calendário "Pinny". Veja o passo a passo em [`.maestro/README.md`](.maestro/README.md).

## Limites conhecidos

- Só iOS por enquanto; a voz e a Apple Intelligence dependem do aparelho.
- O quadro não é virtualizado: quadros com milhares de cartões vão pesar.
- O seletor de fotos do sistema não é totalmente automatizável pelo Maestro; o anexo de foto tem um passo conferido à mão (veja o README dos fluxos).
