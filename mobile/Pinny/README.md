# Pinny · app mobile

[![CI](https://github.com/EnzoFelyx/Pinny/actions/workflows/ci.yml/badge.svg)](https://github.com/EnzoFelyx/Pinny/actions/workflows/ci.yml)

Código do app Expo do Pinny. A apresentação do projeto, a stack e as decisões técnicas estão no [README da raiz](../../README.md).

## Comandos

Requer Node 22 (`.nvmrc`) e Xcode. O projeto usa dev client, não Expo Go.

```bash
npm ci                 # instala as dependências
npm run ios            # gera o projeto nativo e roda no iOS
npm start              # servidor de desenvolvimento
npm test               # testes
npm run test:coverage  # testes com cobertura
npm run lint           # lint
npm run typecheck      # checagem de tipos
maestro test .maestro  # ponta a ponta no simulador (apaga os dados do app)
npm run db:generate    # gera uma migração a partir de src/db/schema.ts
npm run compiler:check -- <arquivos>  # lista bailouts do React Compiler
```

## Onde ler antes de mexer

- [CLAUDE.md](../../CLAUDE.md): decisões de produto, design e arquitetura
- [REGRAS.md](../../REGRAS.md): regras de código (MVVM, cores centralizadas, testes)
- [docs/decisoes/](../../docs/decisoes): decisões por tema, com data
- [.maestro/README.md](.maestro/README.md): como rodar os fluxos de ponta a ponta
- [todo.md](../../todo.md): roadmap por etapas
- [CHANGELOG.md](../../CHANGELOG.md): histórico de mudanças
