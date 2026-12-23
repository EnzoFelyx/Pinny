# Pinny

Quadro kanban mobile em React Native, pensado como um mural de post-its: arraste fluido de cartões e colunas na UI thread, dados local-first e criação de cartões por voz com a IA do próprio iPhone.

**Português** · [English](README.en.md)

[![CI](https://github.com/EnzoFelyx/Pinny/actions/workflows/ci.yml/badge.svg)](https://github.com/EnzoFelyx/Pinny/actions/workflows/ci.yml)
![Expo](https://img.shields.io/badge/Expo-58-000020?logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React_Native-0.88-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)
![Reanimated](https://img.shields.io/badge/Reanimated-4.7-001A72)
![SQLite](https://img.shields.io/badge/SQLite-Drizzle-003B57?logo=sqlite&logoColor=white)

> A v1 está pronta, com as etapas 0 a 15 do [roadmap](todo.md) concluídas, incluindo ícone e splash próprios. É um projeto de portfólio e **não será publicado nas lojas**. Roda só em **iOS**: o Android ficou fora da v1.

## Telas

| Início | Quadro | Cartão |
|:---:|:---:|:---:|
| <img src="docs/screenshots/inicio.png" width="220" alt="Início com as pastas de quadros"> | <img src="docs/screenshots/quadro.png" width="220" alt="Quadro kanban com cartões em estilo post-it"> | <img src="docs/screenshots/cartao.png" width="220" alt="Detalhe do cartão com etiquetas, prazo e checklist"> |

| Agenda | Modelos | Live Activity |
|:---:|:---:|:---:|
| <img src="docs/screenshots/agenda.png" width="220" alt="Agenda com os prazos do mês"> | <img src="docs/screenshots/modelos.png" width="220" alt="Modelos de quadro prontos: Estudos, Tarefas da semana, Projeto pessoal e Viagem"> | <img src="docs/screenshots/live-activity.png" width="220" alt="Live Activity na tela bloqueada com o tempo que falta para o prazo"> |

| Arrastar entre colunas | Da tela bloqueada ao cartão |
|:---:|:---:|
| <img src="docs/screenshots/arraste.gif" width="260" alt="Cartão sendo arrastado de uma coluna para outra"> | <img src="docs/screenshots/live-activity.gif" width="260" alt="Toque na Live Activity da tela bloqueada abrindo o cartão"> |

## Sobre o Projeto

Um app de organização pessoal no estilo Trello, com tom amigável e paleta pastel. O diferencial é a movimentação dos cartões: dentro da coluna, entre colunas e em lote, com a mesma fluidez de um kanban no desktop.

- **Quadros em pastas**, com cor e ícone por pasta, fixação no topo e busca sem diferenciar acentos
- **Quadro kanban** com arraste de cartões e reordenação de colunas segurando o cabeçalho, seleção múltipla para mover, arquivar ou apagar em lote, filtros e busca com marca-texto
- **Cartão completo**: descrição, etiquetas coloridas, prioridade, data com lembrete, checklist com progresso e fotos da câmera ou da galeria
- **Prazo visual**: o post-it muda de aparência quando o prazo se aproxima ou vence
- **Agenda** mensal e semanal, com sincronização opcional com o calendário do iPhone
- **Criar cartão por voz**: você fala e a Apple Intelligence monta título, descrição, data e coluna; você sempre confere antes de salvar
- **Automações por coluna**, como marcar o checklist ao mover para "Concluído"
- **Live Activity** na tela bloqueada, com o tempo que falta para o prazo mais próximo e o progresso do checklist; a Dynamic Island mostra o tempo
- **Desfazer e refazer ao chacoalhar**, com histórico das últimas 20 ações
- **Modelos de quadro** prontos e personalizados
- **Ajustes com privacidade**: ligar e desligar lembretes, calendário e chacoalhar, ler a política de privacidade, exportar os dados em JSON (sem as fotos) e apagar tudo

Os dados ficam no aparelho: não há backend, conta nem analytics.

## Stack

| Tecnologia | Versão | Papel no projeto |
|------------|--------|------------------|
| React Native | 0.88.1 | Base do aplicativo |
| Expo (dev client) | ~58.1.2 | Plataforma e build, com módulos nativos próprios |
| Expo Router | ~58.0.35 | Rotas por arquivos, Native Tabs com Liquid Glass e folhas nativas do iOS |
| TypeScript | ~6.0.3 | Tipagem estática, incluindo o contrato entre View e ViewModel |
| Reanimated + Worklets | 4.7.1 / 0.13.0 | Arraste, molas e animações na UI thread |
| Gesture Handler | ~3.3.0 | Gestos de segurar, arrastar e puxar |
| expo-sqlite + Drizzle ORM | ~58.0.18 / ^0.45.4 | Banco local e migrações |
| Zod (drizzle-zod) | ^4.6.7 | Validação do que os repositórios leem do banco, com schemas derivados das tabelas |
| NativeWind | 4.2.7 | Estilo utilitário com Tailwind e tokens de cor centralizados |
| expo-speech-recognition | ^58.2.0 | Transcrição da fala |
| Foundation Models (Swift) | iOS 26 | IA da Apple no aparelho, num módulo Expo próprio |
| WidgetKit + ActivityKit (Swift) | iOS 16.4+ | Live Activity, numa extensão criada por config plugin |
| Jest + Testing Library | ~30.5.2 / ^14.1.0 | Testes de regra, repositório, ViewModel e componente |
| Maestro | — | Testes de ponta a ponta no simulador do iOS |

## Arquitetura

O app segue **MVVM**, com uma pasta por funcionalidade em `src/features/<feature>/`:

| Camada | Pasta | Papel |
|--------|-------|-------|
| **Model** | `model/` | Tipos, repositórios, serviços atrás de interfaces e regras em funções puras, sem UI |
| **ViewModel** | `viewmodel/` | Hook `useXxxViewModel`: estado da tela e ações com nome de intenção; devolve dados prontos para exibir |
| **View** | `view/` | Só renderiza o que o ViewModel entrega e repassa os eventos |

## Decisões Técnicas

### Arraste na UI thread

Ao segurar, o cartão é desenhado num "fantasma" por cima da tela, que segue o dedo nos dois eixos. A coluna sob o dedo, a vaga e a rolagem automática nas bordas são calculadas na UI thread. Ao soltar, o cartão verdadeiro assume do mesmo ponto e assenta com uma mola dentro da própria lista, para o quique acompanhar a rolagem. A meta é 60fps com até cerca de 300 cartões por quadro.

### Local-first, com o schema como fonte única

As tabelas do Drizzle são a fonte única de verdade: os schemas Zod e os tipos TypeScript derivam delas, e os repositórios validam com Zod o que leem. A ordem de pastas, quadros, colunas, cartões e checklist usa posição decimal: mover um item grava só ele, com o ponto médio entre os vizinhos.

### IA no aparelho, com plano B

O cartão falado é montado pela Apple Intelligence via Foundation Models, num módulo nativo em Swift. Sem Apple Intelligence, com erro, demora ou resposta fora do formato, um interpretador por regras assume. Nada sai do celular.

### Live Activity em Swift próprio

A extensão WidgetKit é escrita em SwiftUI, sem biblioteca de terceiros. Um config plugin (`plugins/withLiveActivity.js`) cria o alvo no Xcode a cada prebuild, e um módulo Expo local conversa com o ActivityKit. O cartão escolhido é o de prazo mais próximo nas próximas 24 h, e o contador anda sozinho no SwiftUI, sem acordar o app. Um teste confere se as cores do Swift são as do tema.

### Desfazer como dado

O histórico é uma pilha imutável de até 20 ações, cada uma guardando a operação que a desfaz. Apagar um quadro, por exemplo, pode ser desfeito pelo aviso ou chacoalhando o celular, e tudo volta com os mesmos ids e posições.

### Carregamento sem salto

As telas que carregam dados (Início, pasta, quadro, Agenda, Modelos e Busca) têm skeleton. Uma única faixa de brilho atravessa todas as barras na UI thread e fica parada com "Reduzir movimento".

### Acessibilidade

Os controles têm rótulo e papel para o VoiceOver, os arrastes têm alternativa sem gesto, e o arraste perde giro e mola com "Reduzir movimento". A fonte acompanha o tamanho escolhido no sistema.

### Testes com SQL de verdade

Os repositórios são testados num SQLite em memória com as migrações reais, sem mock do banco. Os ViewModels rodam com `renderHook` sobre esses repositórios. Um teste confere o contraste WCAG AA de cada par de cores do tema. Os fluxos principais (primeiro acesso, Ajustes, quadro e cartão, agenda, modelos, busca, base populada e apagar tudo) rodam de ponta a ponta no simulador com [Maestro](mobile/Pinny/.maestro/README.md). A CI roda lint, typecheck e testes com cobertura em todo PR.

## Como Rodar

### Pré-requisitos

- [Node.js](https://nodejs.org/en/) 22 (versão em `mobile/Pinny/.nvmrc`)
- [Xcode](https://developer.apple.com/xcode/) com simulador ou iPhone (apenas macOS)
- Para a criação por voz com IA: iPhone com iOS 26 e Apple Intelligence ativada (sem isso, o app usa o interpretador por regras)

O projeto usa dev client, não Expo Go.

### Instalação

```bash
git clone https://github.com/EnzoFelyx/Pinny.git
cd Pinny/mobile/Pinny
npm ci
```

### Execução

```bash
npm run ios            # gera o projeto nativo e roda no iOS
npm start              # servidor de desenvolvimento (com o app já instalado)
npm test               # testes
npm run test:coverage  # testes com cobertura
npm run lint           # lint
npm run typecheck      # checagem de tipos
maestro test .maestro  # ponta a ponta (apaga os dados do app no simulador)
```

## Estrutura do Projeto

```
mobile/Pinny/
├── src/
│   ├── app/          # Rotas do Expo Router: abas, telas e folhas nativas
│   ├── features/     # Uma pasta por funcionalidade, cada uma com model/, viewmodel/ e view/
│   │                 # board, card, folders, templates, calendar, calendarSync, voice,
│   │                 # automations, history, reminders, settings, liveActivity, feedback
│   ├── components/   # Componentes compartilhados: Card, Column, botões de vidro, Skeleton…
│   ├── db/           # Schema do Drizzle, cliente e migrações
│   ├── theme/        # Cores, tipografia e tokens de movimento
│   ├── i18n/         # Textos da interface em pt-BR
│   ├── hooks/        # Hooks compartilhados
│   ├── utils/        # Funções puras (posição decimal, texto, datas)
│   └── test/         # Fábricas, banco de teste e mocks nativos
├── modules/
│   ├── apple-intelligence/  # Módulo Expo em Swift com Foundation Models
│   ├── live-activity/       # Módulo Expo (ActivityKit) e extensão WidgetKit em Swift
│   └── shake-to-undo/       # Módulo Expo em Swift para o chacoalhar
├── plugins/          # Config plugins (ícones da tab bar e extensão da Live Activity)
└── .maestro/         # Fluxos de ponta a ponta
```

O contexto do produto fica no [CLAUDE.md](CLAUDE.md), as decisões por tema em [docs/decisoes/](docs/decisoes), as regras de código no [REGRAS.md](REGRAS.md) e o histórico de mudanças no [CHANGELOG.md](CHANGELOG.md).

## Limites Conhecidos

- A Live Activity só começa com o app aberto (sem servidor, o iOS não deixa iniciar com ele fechado) e dura até 8 h ativa.
- O quadro não é virtualizado: quadros com milhares de cartões vão pesar.
- A voz e a Apple Intelligence dependem do aparelho.
- O anel do "puxar para excluir" e a transição do skeleton ainda não seguem "Reduzir movimento".
- As telas (Views) não têm teste unitário; quem as cobre são os fluxos do Maestro.

## Próximos Passos

Ideias para [depois da v1](docs/contexto/roadmap.md), sem data:

- **Mascote** que reage às interações
- **Tema escuro** e cores personalizáveis, inclusive por coluna
- **Virtualização do quadro**
- **Widget de tela inicial** com os próximos cartões
- **Android**

## Licença

[MIT](LICENSE) © Enzo Felix

## Autor

**Enzo Felix** — Mobile Developer

[GitHub](https://github.com/EnzoFelyx) · [LinkedIn](https://www.linkedin.com/in/enzofelyx/) · [enzofelyx@gmail.com](mailto:enzofelyx@gmail.com)
