# Testes de ponta a ponta (Maestro)

Fluxos da etapa 12 (Primeiro acesso e Ajustes) e da etapa 14 (quadro, cartão, agenda, modelos, busca, base populada e apagar com mídia), para o simulador do iOS.

> **Os fluxos apagam os dados do app** (`clearState`). Rode só num simulador, nunca no iPhone com os seus dados.

## Como rodar

1. Instale o app no simulador: `npx expo run:ios`.
2. Deixe o Metro ligado na porta 8081: `npx expo start --dev-client`.
3. Em outro terminal, na pasta `mobile/Pinny`:

```bash
maestro test .maestro
```

Um fluxo só: `maestro test .maestro/01-first-access.yaml`. Metro em outro endereço: `-e DEV_URL="<link do dev client>"` (o padrão está em `subflows/connect.yaml`).

## Fluxos

| Arquivo                    | O que confere                                                                   |
| -------------------------- | ------------------------------------------------------------------------------- |
| `01-first-access.yaml`     | "Continuar" só com nome, saudação com acento, nome mantido ao reabrir           |
| `02-settings-screens.yaml` | Abrir e voltar em cada subtela de Ajustes, rolando as longas até o fim          |
| `03-settings-toggles.yaml` | Lembretes e chacoalhar persistem; calendário explica a permissão antes de pedir |
| `04-export-data.yaml`      | Exportar abre a folha de compartilhar com o JSON                                |
| `05-erase-data.yaml`       | Cancelar não apaga; confirmar apaga tudo e pede o nome de novo                  |
| `06-board-and-card.yaml`   | Usuário novo: Início vazia, criar pasta, quadro e cartão, abrir o cartão e um passo |
| `07-agenda.yaml`           | Agenda vazia para o usuário novo; com um prazo, o mês deixa de estar vazio      |
| `08-templates.yaml`        | Modelos prontos e "Meus modelos" vazio; prévia, aviso sem pasta e quadro criado |
| `09-search.yaml`           | Dica da busca, resultado sem diferenciar caixa e acento, e "nenhum encontrado"  |
| `10-populated.yaml`        | Base populada pelas ferramentas de desenvolvimento (pasta grande e quadro 10 × 40) |
| `11-erase-with-media.yaml` | Apagar tudo com foto, lembrete e calendário "Pinny"; o Calendário do iPhone fica sem o "Pinny" |

Os fluxos 06 a 10 foram rodados no simulador em 2026-12-22 e passaram. O 11 também chegou ao fim, com duas ressalvas: o toque na foto e o interruptor da sincronização são por posição na tela (o seletor de fotos do sistema não expõe texto de forma estável), então confira os prints `11-card-with-photo` e `11-calendar-synced` na primeira vez. O fluxo 10 usa botões que só existem no dev client (`__DEV__`).

Os seletores usam o texto lido pelo leitor de tela, que às vezes junta título e descrição (por isso o `.*`).
