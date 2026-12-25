# Pinny

Quadro kanban para iPhone em React Native, com arraste fluido, dados só no aparelho e cartões criados por voz com a IA da Apple.

**Português** · [English](README.en.md)

**[Testar o app no navegador](https://enzofelyx-dev.vercel.app/demos/pinny)** · [Quadro em tela larga](https://enzofelyx-dev.vercel.app/demos/kanban) · [Estudo de caso](https://enzofelyx-dev.vercel.app/apps/pinny)

[![CI](https://github.com/EnzoFelyx/Pinny/actions/workflows/ci.yml/badge.svg)](https://github.com/EnzoFelyx/Pinny/actions/workflows/ci.yml)
![React Native](https://img.shields.io/badge/React_Native-20232A?logo=react&logoColor=61DAFB)
![Expo](https://img.shields.io/badge/Expo-000020?logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Swift](https://img.shields.io/badge/Swift-F05138?logo=swift&logoColor=white)

| Arrastar entre colunas | Da tela bloqueada ao cartão |
|:---:|:---:|
| <img src="docs/screenshots/arraste.gif" width="260" alt="Cartão sendo arrastado de uma coluna para outra"> | <img src="docs/screenshots/live-activity.gif" width="260" alt="Toque na Live Activity da tela bloqueada abrindo o cartão"> |

> **Situação:** v1 pronta, só para iOS. É um projeto de portfólio e não será publicado nas lojas. A versão do navegador é uma demonstração: não tem voz, lembretes, calendário do iPhone nem Live Activity.

## O que faz

- **Arraste fluido:** cartões mudam de lugar e de coluna, um a um ou em lote, e as colunas também se movem.
- **Cartão por voz:** você fala, e a IA do iPhone preenche título, descrição, data e coluna. Nada é salvo sem a sua confirmação.
- **Prazo à vista:** o post-it muda quando o prazo se aproxima ou vence, e uma Live Activity mostra na tela bloqueada quanto falta.
- **Agenda:** visão de mês e semana, com lembretes e sincronização opcional com o calendário do iPhone.
- **Chacoalhar para desfazer:** histórico das últimas 20 ações, com desfazer e refazer.
- **Automações e modelos:** regras por coluna, como marcar o checklist ao concluir, e quadros prontos.
- **Privacidade:** sem conta, servidor ou analytics. Dá para exportar os dados em JSON (sem as fotos) e apagar tudo.

| Início | Cartão | Agenda | Modelos |
|:---:|:---:|:---:|:---:|
| <img src="docs/screenshots/inicio.png" width="180" alt="Início com as pastas de quadros"> | <img src="docs/screenshots/cartao.png" width="180" alt="Detalhe do cartão com etiquetas, prazo e checklist"> | <img src="docs/screenshots/agenda.png" width="180" alt="Agenda com os prazos do mês"> | <img src="docs/screenshots/modelos.png" width="180" alt="Modelos de quadro prontos: Estudos, Tarefas da semana, Projeto pessoal e Viagem"> |

## Decisões técnicas

### O arraste inteiro na UI thread

Ao segurar, uma cópia do cartão segue o dedo por cima da tela. A coluna, a vaga e a rolagem nas bordas são calculadas na UI thread, e o React só recebe o resultado final. A meta é 60 fps com até cerca de 300 cartões por quadro.

**O que pesou:** na primeira versão, a cópia voava até o destino e ficava presa se o quadro rolasse no caminho. Agora, ao soltar, o cartão verdadeiro assume do mesmo ponto.

### Seleção sem redesenhar 400 cartões

Num quadro de teste com 400 cartões, entrar no modo de seleção travava. Os marcados foram para a UI thread, e cada cartão muda de aparência sem passar pelo React.

**O que pesou:** isso depende do React Compiler, que deixa de otimizar um arquivo sem avisar. O `npm run compiler:check` aponta onde isso acontece.

### IA no aparelho, com plano B

Um módulo próprio em Swift usa o modelo da Apple (Foundation Models), e a resposta é validada com Zod. Sem Apple Intelligence, com erro ou demora, um interpretador por regras monta o cartão. Nada sai do celular.

**O que pesou:** o modelo é pequeno e errava contas de data. Por isso ele recebe um calendário pronto, e o título só aceita palavras que foram ditas.

### Mover grava um item só

A ordem usa posição decimal: o item movido fica com o ponto médio entre os vizinhos. As tabelas do Drizzle são a fonte única, e os tipos e as validações saem delas.

**O que pesou:** numerar 1, 2, 3 seria mais simples, mas cada movimento regravaria a lista. O custo é renumerar quando o vão entre dois vizinhos fica pequeno demais.

### Live Activity em Swift, sem biblioteca

A extensão é escrita em SwiftUI, e um config plugin a recria no Xcode a cada prebuild. O contador anda sozinho, sem acordar o app.

**O que pesou:** sem servidor, ela só começa com o app aberto e fica ativa por até 8 horas. Em troca, o app continua sem backend.

As outras decisões, com data e motivo, estão em [docs/decisoes/](docs/decisoes).

## Qualidade

- **Mais de 800 testes** de regras, repositórios, ViewModels e componentes. Os repositórios rodam num SQLite real em memória, com as migrações do app, sem mock do banco.
- **Ponta a ponta:** 11 fluxos no simulador do iOS com o [Maestro](mobile/Pinny/.maestro/README.md), do primeiro acesso a apagar tudo.
- **CI em todo PR:** lint, tipos e testes com cobertura.
- **Acessibilidade:** rótulos para o VoiceOver, alternativa sem gesto para os arrastes e um teste que confere o contraste WCAG AA das cores do tema.

## Como rodar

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

## Stack e estrutura

| Tecnologia | Papel no projeto |
|---|---|
| React Native, Expo (dev client) e TypeScript | Base do app, com módulos nativos próprios |
| Expo Router | Rotas por arquivos, abas e folhas nativas do iOS |
| Reanimated e Gesture Handler | Arraste, molas e animações na UI thread |
| expo-sqlite, Drizzle ORM e Zod | Banco local, migrações e validação do que é lido |
| NativeWind | Estilo com tokens de cor centralizados |
| Swift: Foundation Models, WidgetKit e ActivityKit | IA no aparelho e Live Activity |
| Jest, Testing Library e Maestro | Testes unitários, de componente e de ponta a ponta |

O app segue **MVVM**, com uma pasta por funcionalidade: a View só renderiza, o ViewModel entrega dados prontos e o Model guarda as regras, sem UI.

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

## Limites conhecidos

- O quadro não é virtualizado: com milhares de cartões, vai pesar.
- A voz e a Apple Intelligence dependem do aparelho.
- O anel do "puxar para excluir" e a transição do skeleton ainda não seguem "Reduzir movimento".
- As telas (Views) não têm teste unitário; quem as cobre são os fluxos do Maestro.
- Tema escuro, Android e widget de tela inicial ficaram [fora da v1](docs/contexto/roadmap.md).

## Próximos passos

São objetivos de longo prazo: este é um projeto de demonstração, e é para cá que eu o levaria.

- **Um quadro que planeja com você:** a IA do aparelho olha prazos e atrasos, propõe o plano da semana, e você só arrasta o que quiser mudar.
- **Da parede para o app:** fotografar um mural de post-its e ver cada papel virar um cartão, já na coluna certa.
- **Quadro a várias mãos:** família ou amigos no mesmo quadro, ao vivo.

## Licença

[MIT](LICENSE) © Enzo Felix

## Autor

**Enzo Felix**, engenheiro de software com foco em IA

[Portfólio](https://enzofelyx-dev.vercel.app) · [GitHub](https://github.com/EnzoFelyx) · [LinkedIn](https://www.linkedin.com/in/enzofelyx/) · [enzofelyx@gmail.com](mailto:enzofelyx@gmail.com)
