# Testes de ponta a ponta (Maestro)

Fluxos da etapa 12 (Primeiro acesso e Ajustes), para o simulador do iOS.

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

Os seletores usam o texto lido pelo leitor de tela, que às vezes junta título e descrição (por isso o `.*`).
