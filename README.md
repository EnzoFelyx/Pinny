# Pinny

Quadro kanban mobile em React Native, pensado como um mural de post-its: arraste fluido de cartões e colunas na UI thread, dados local-first e criação de cartões por voz com a IA do próprio iPhone.

**Português** · [English](README.en.md)

[![CI](https://github.com/EnzoFelyx/Pinny/actions/workflows/ci.yml/badge.svg)](https://github.com/EnzoFelyx/Pinny/actions/workflows/ci.yml)
![Expo](https://img.shields.io/badge/Expo-58-000020?logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React_Native-0.88-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)
![Reanimated](https://img.shields.io/badge/Reanimated-4.7-001A72)
![SQLite](https://img.shields.io/badge/SQLite-Drizzle-003B57?logo=sqlite&logoColor=white)

> 🚧 Em desenvolvimento. As etapas 0 a 11 do [roadmap](todo.md) estão concluídas; faltam Configurações, Widgets/Live Activities e a publicação.

<!-- Prints: descomentar quando as imagens estiverem em docs/screenshots/
## Telas

| Início | Quadro | Arrastando | Cartão | Voz com IA |
|:---:|:---:|:---:|:---:|:---:|
| <img src="docs/screenshots/inicio.png" width="180" alt="Início com pastas de quadros"> | <img src="docs/screenshots/quadro.png" width="180" alt="Quadro kanban"> | <img src="docs/screenshots/arraste.png" width="180" alt="Cartão sendo arrastado entre colunas"> | <img src="docs/screenshots/cartao.png" width="180" alt="Detalhe do cartão"> | <img src="docs/screenshots/voz.png" width="180" alt="Criar cartão por voz"> |
-->

## Sobre o Projeto

Um app de organização pessoal no estilo Trello, com tom amigável e paleta pastel. O diferencial é a movimentação dos cartões: dentro da coluna, entre colunas e em lote, com a mesma fluidez de um kanban no desktop.

- **Quadros em pastas**, com cor e ícone por pasta, fixação no topo e busca sem diferenciar acentos
- **Quadro kanban** com arraste de cartões e reordenação de colunas segurando o cabeçalho, seleção múltipla para mover, arquivar ou apagar em lote, filtros e busca com marca-texto
- **Cartão completo**: descrição, etiquetas coloridas, prioridade, data com lembrete, checklist com progresso e fotos da câmera ou da galeria
- **Prazo visual**: o post-it muda de aparência quando o prazo se aproxima ou vence
- **Agenda** mensal e semanal, com sincronização opcional com o calendário do iPhone
- **Criar cartão por voz**: você fala e a Apple Intelligence monta título, descrição, data e coluna; você sempre confere antes de salvar
- **Automações por coluna**, como marcar o checklist ao mover para "Concluído"
- **Desfazer ao chacoalhar**, com histórico das últimas 20 ações
- **Modelos de quadro** prontos e personalizados

Tudo fica no aparelho: não há backend nem conta.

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
| Zod (drizzle-zod) | ^4.6.7 | Validação de toda leitura do banco, com schemas derivados das tabelas |
| NativeWind | 4.2.7 | Estilo utilitário com Tailwind e tokens de cor centralizados |
| expo-speech-recognition | ^58.2.0 | Transcrição da fala |
| Foundation Models (Swift) | iOS 26 | IA da Apple no aparelho, num módulo Expo próprio |
| Jest + Testing Library | ~30.5.2 / ^14.1.0 | Testes de regra, repositório, ViewModel e componente |

## Decisões Técnicas

### Arraste na UI thread

Ao segurar, o cartão é desenhado num "fantasma" por cima da tela, que segue o dedo nos dois eixos. A coluna sob o dedo, a vaga e a rolagem automática nas bordas são calculadas na UI thread. Ao soltar, o cartão verdadeiro assume do mesmo ponto e assenta com uma mola dentro da própria lista, para o quique acompanhar a rolagem. A meta é 60fps com cerca de 300 cartões por quadro, e o quadro não trava com milhares.

### Local-first, com o schema como fonte única

As tabelas do Drizzle são a fonte única de verdade: os schemas Zod e os tipos TypeScript derivam delas, e toda leitura passa pelo Zod. A ordem de pastas, quadros, colunas, cartões e checklist usa posição decimal: mover um item grava só ele, com o ponto médio entre os vizinhos.

### IA no aparelho, com plano B

O cartão falado é montado pela Apple Intelligence via Foundation Models, num módulo nativo em Swift. Sem Apple Intelligence, com erro, demora ou resposta fora do formato, um interpretador por regras assume. Nada sai do celular.

### Desfazer como dado

O histórico é uma pilha imutável de até 20 ações, cada uma guardando a operação que a desfaz. Apagar um quadro, por exemplo, pode ser desfeito pelo aviso ou chacoalhando o celular, e tudo volta com os mesmos ids e posições.

### Testes com SQL de verdade

Os repositórios são testados num SQLite em memória com as migrações reais, sem mock do banco. Os ViewModels rodam com `renderHook` sobre esses repositórios. Um teste confere o contraste WCAG AA de cada par de cores do tema. A CI roda lint, typecheck e testes com cobertura em todo PR.

## Como Rodar

### Pré-requisitos

- [Node.js](https://nodejs.org/en/) 22 (versão em `mobile/Pinny/.nvmrc`)
- [Xcode](https://developer.apple.com/xcode/) com simulador ou iPhone (apenas macOS)
- Para a criação por voz com IA: iPhone com iOS 26 e Apple Intelligence ativada (sem isso, o app usa o interpretador por regras)

O desenvolvimento é **iOS first**: o Android ainda não é testado. O projeto usa dev client, não Expo Go.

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
```

## Estrutura do Projeto

```
mobile/Pinny/
├── src/
│   ├── app/          # Rotas do Expo Router: abas, telas e folhas nativas
│   ├── features/     # Uma pasta por funcionalidade, cada uma com model/, viewmodel/ e view/
│   │                 # board, card, folders, templates, calendar, calendarSync, voice,
│   │                 # automations, history, reminders, settings, feedback
│   ├── components/   # Componentes compartilhados: Card, Column, botões de vidro, Skeleton…
│   ├── db/           # Schema do Drizzle, cliente e migrações
│   ├── theme/        # Cores, tipografia e tokens de movimento
│   ├── i18n/         # Textos da interface em pt-BR
│   ├── hooks/        # Hooks compartilhados
│   ├── utils/        # Funções puras (posição decimal, texto, datas)
│   └── test/         # Fábricas, banco de teste e mocks nativos
├── modules/
│   ├── apple-intelligence/  # Módulo Expo em Swift com Foundation Models
│   └── shake-to-undo/       # Módulo Expo em Swift para o chacoalhar
└── plugins/          # Config plugins (ícones vetoriais da tab bar)
```

As decisões de produto e design ficam no [CLAUDE.md](CLAUDE.md), as regras de código no [REGRAS.md](REGRAS.md) e o histórico de mudanças no [CHANGELOG.md](CHANGELOG.md).

## Próximos Passos

Pelo [roadmap](todo.md):

- **Configurações e privacidade** (etapa 12)
- **Widget de tela inicial e Live Activity** com os próximos cartões (etapa 13)
- **Polimento, testes das Views e publicação** na App Store (etapa 14)

## Licença

[MIT](LICENSE) © Enzo Felix

## Autor

**Enzo Felix** — Mobile Developer

[GitHub](https://github.com/EnzoFelyx) · [LinkedIn](https://www.linkedin.com/in/enzofelyx/) · [enzofelyx@gmail.com](mailto:enzofelyx@gmail.com)
