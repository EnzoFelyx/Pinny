# Decisões: Desfazer ao chacoalhar

> Parte da seção 9 do `CLAUDE.md`. Decisões novas deste tema entram aqui, com data. Leia quando: ao mexer no histórico, desfazer/refazer ou snackbar.

- **Desfazer ao chacoalhar (antecipado na etapa 6.1, 2026-10-29):**
  - Histórico **global** em memória (`features/history/model/historyStore.ts`): toda tela registra a ação com a operação que a desfaz.
  - **Desfazer várias vezes e refazer (2026-10-29):** duas pilhas (até 20 ações). `applyUndo` devolve a operação inversa; desfazer a guarda em "refazer" e refazer a devolve. Uma ação nova limpa o "refazer".
  - **Igual ao "Agitar para Desfazer" do iOS (decisão do autor, 2026-10-29):**
    - Chacoalhar abre o **alerta nativo** (`Alert.alert`): "Desfazer Movimento" com [Desfazer], "Refazer Movimento" com [Refazer], ou as duas opções juntas, sempre com "Cancelar". A regra fica em `shakePrompt.ts`.
    - Nada é desfeito sem confirmação. Sem nada no histórico, chacoalhar não faz nada, e não há aviso depois de desfazer.
    - Nomes das ações no estilo do iOS: `ptBR.history.actions` ("Movimento", "Criação").
  - O chacoalhar vem do acelerômetro (`expo-sensors`), detectado pela função pura `shakeDetector.ts` (valores em `src/constants/shake.ts`) atrás da interface `ShakeService`. O sensor só fica ligado com o app aberto.
  - Respeita o **"Agitar para Desfazer"** do iPhone (Ajustes → Acessibilidade → Toque), lido pelo módulo Expo local `modules/shake-to-undo` (Swift, `UIAccessibility.isShakeToUndoEnabled`). Com ele desligado, chacoalhar não faz nada.
  - Aviso depois de mover (`decideUndoNotice`): na primeira vez, um snackbar ensina o chacoalhar ("Experimente chacoalhar para desfazer a ação", com ícone), sem botão. Quem não pode chacoalhar recebe sempre o snackbar com "Desfazer" (regra 15), que desfaz direto, sem alerta. A primeira vez fica gravada na tabela `preferences`.
  - Um único snackbar global (`features/feedback`), montado no layout raiz.
  - No dev client, o gesto de chacoalhar do menu de desenvolvimento foi desligado no aparelho (Go home → Settings → Menu gestures). O menu abre com três dedos ou `m` no Metro.
- **Ajustes > "Desfazer ao chacoalhar" (etapa 12, 2026-12-21):** desliga o chacoalhar. `useShakeAvailability` lê a preferência e, com ela desligada, o aviso volta a trazer o botão "Desfazer" (regra 15).
