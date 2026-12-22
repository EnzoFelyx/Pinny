# Decisões: Dados e preferências

> Parte da seção 9 do `CLAUDE.md`. Decisões novas deste tema entram aqui, com data. Leia quando: ao mexer no banco (Drizzle, SQLite, Zod), ordenação, histórico, preferências e idioma do iOS.

- **Dados local-first (etapa 4, 2026-10-28):** `expo-sqlite` + **Drizzle ORM** (migrações em `src/db/migrations`, geradas com `npm run db:generate`) + **Zod** via `drizzle-zod`. As tabelas em `src/db/schema.ts` são a fonte única: os schemas Zod e os tipos derivam delas. IDs com `expo-crypto` (`randomUUID`). Datas em ISO 8601 UTC.
  - **Ordenação por posição decimal:** mover um item grava só ele, com o ponto médio entre `previousId` e `nextId`; a lista é renumerada só quando o vão fica pequeno demais (`src/utils/position.ts`). Vale para pastas, quadros, colunas, cartões e checklist.
  - **Repositórios** atrás de interfaces em `features/<feature>/model/`; toda leitura passa pelo Zod (`parseRows`).
  - **Histórico de ações** em `features/history/model/actionHistory.ts`: pilha imutável de até `HISTORY_LIMIT` (20) entradas, cada uma com a operação que desfaz a ação.
- **Preferências (2026-10-29):** tabela `preferences` (chave/valor, migração `0002`) com `preferencesRepository` em `features/settings/model`. Entra em "Apagar todos os meus dados".
- **Idioma do app no iOS (2026-11-21):** o `app.json` declara pt-BR no Info.plist (`CFBundleDevelopmentRegion`, `CFBundleLocalizations` e `CFBundleAllowMixedLocalizations`). Sem isso, as telas do sistema dentro do app (ex.: a câmera, com "Retake"/"Use Photo") apareciam em inglês. Mudou o `app.json`: rodar `npx expo prebuild` e rebuild.
- **Ajustes e dados (etapa 12, 2026-12-21):**
  - Preferências novas: `userName` (nome da saudação) e `remindersDisabled` e `shakeToUndoDisabled`. As duas últimas ficam ao contrário: a linha só existe quando a função está desligada, então sem linha vale ligado.
  - **Exportar dados:** JSON só com o conteúdo (pastas, quadros, colunas, cartões, etiquetas e checklists), sem fotos nem preferências. Vai pela folha de compartilhar e o arquivo temporário é apagado depois.
  - **Apagar todos os meus dados**, nesta ordem: cancela os lembretes, apaga o calendário "Pinny", esvazia o banco numa transação, limpa o histórico e, por último, apaga as fotos. Falha em calendário, lembretes ou fotos não impede o resto e avisa por snackbar.
