# Design no Figma (seção 8)

> Parte do `CLAUDE.md` do Pinny, separada para economizar tokens. Leia quando: qualquer etapa de tela: arquivo, nodes e seção do Figma de cada etapa.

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
- **Etapa 12 (Configurações e privacidade): seção "Pinny · 07 · Ajustes"**, node `207:85`. Telas: "Ajustes · Preferências e dados" (`207:2412`), "Notificações" (`207:86`), "Sobre o Pinny" (`207:89`), "Privacidade" (`207:92`), "Termos" (`207:95`), "Licenças" (`207:98`), "Exportar dados" (`207:101`), "Apagar dados · Confirmação" (`207:104`) e "Apagar dados · Sucesso" (`207:107`). A tela de primeira abertura com o nome da saudação está nos frames "Primeiro acesso · Empty name" (`76:3477`) e "Primeiro acesso · Name entered" (`76:3636`). Sem opção de tema ou cor, mesmo que o Figma mostre (ver seção 3). Medidas, cores e textos dessas telas estão em `docs/contexto/etapa-12-ajustes.md`.
