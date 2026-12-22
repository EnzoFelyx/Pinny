# Decisões: Live Activity

> Tema: Live Activity na tela bloqueada e Dynamic Island (etapa 13), a extensão WidgetKit e o config plugin que a gera. Detalhes de tela em `docs/contexto/etapa-13-live-activity.md`.

## 2026-12-21 — Escopo (decisão do autor)

- Só Live Activity, só no iPhone, em Swift próprio (WidgetKit e ActivityKit), sem `expo-widgets`.
- Sem widget na tela de início: não tem tela no Figma e saiu da v1.
- Android fica para depois da v1.

## 2026-12-22 — Início só em primeiro plano (técnica, provisória, a confirmar)

- O ActivityKit só inicia Live Activity com o app em primeiro plano. Sem servidor nem push, o Pinny não tem como iniciar uma com o app fechado.
- Ela aparece se o app foi aberto, ou voltou ao primeiro plano, com o prazo já nas próximas 24 h. Não inicia sozinha com o app fechado.
- Duração máxima: 8 h ativa, mais até 4 h na tela bloqueada depois de encerrar (limite do sistema).

## 2026-12-22 — Qual cartão aparece (provisória, a confirmar)

- O de prazo mais próximo entre os que `getDeadlineStatus` marca como `soon` (até 24 h, não vencido).
- Fora: concluídos, arquivados e os de pastas arquivadas.
- Sincronização pelo `useDataSync`, com `LiveActivityListener` no layout raiz. Uma Live Activity por vez.

## 2026-12-22 — Textos e tempo (provisória, a confirmar)

- Sem texto no Swift: "Faltam", "Atrasado", "2 de 3", o subtítulo e o nome do app vêm prontos do i18n pelo payload.
- Tempo restante contado pelo SwiftUI, sem o app precisar atualizar a cada minuto (formato revisto abaixo, em "Correções depois do teste").
- Vencido: `staleDate` = prazo troca a pílula por "Atrasado" (pêssego, `peach`).

## 2026-12-22 — Extensão por config plugin (provisória, a confirmar)

- Alvo gerado por `plugins/withLiveActivity.js` com `withXcodeProject`, sem biblioteca nova (`ios/` fica fora do git e é recriada pelo `prebuild`).
- Swift em `modules/live-activity/extension`; `PinnyActivityAttributes.swift` compartilhado pelos dois alvos.
- Bundle id da extensão: `com.enzofelyx.pinny.LiveActivity`. `NSSupportsLiveActivities` no app.
- Fontes Nunito embutidas na extensão (`UIAppFonts`), com fallback para a fonte do sistema.
- Cores num arquivo só (`LiveActivityColors.swift`), conferido por teste contra `src/theme/colors.ts`.

## 2026-12-22 — Toque e encerramento (provisória, a confirmar)

- Tocar abre `pinny://card/<id>` pelo expo-router, sem `openRoute`. Com o app fechado, não há pilha para voltar (ver "Correções depois do teste").
- "Apagar todos os meus dados" encerra a Live Activity.
- A extensão não cobre o Android, e não há widget de tela de início.

## 2026-12-22 — Correções depois do teste no simulador (técnicas, provisórias, a confirmar)

- **Largura do contador:** o texto de tempo do SwiftUI ocupa toda a largura que recebe, e `.fixedSize()` nele dá largura infinita: o cartão saía vazio, a extensão caía com checklist e a ilha aberta ficava só com o ícone. A largura vem de um texto comum invisível, o mais comprido que o contador ainda vai mostrar. Não usar `.fixedSize()` em texto de tempo.
- **Formato:** "19 min" e "2 h e 15 min" (na ilha compacta, "19 min" e "2h 15min"), sem segundos, arredondado para cima, com `Text(.currentDate, format: .offset(to:))` no iOS 18+. No iOS 16.4 a 17, contador numérico com segundos ("2:15:30"), que não depende de idioma.
- **Idioma:** a extensão declara só pt-BR no Info.plist (plugin `withLiveActivity`), como o app. O contador segue o idioma da extensão e ignora o do formato.
- **Fundo:** `colors.surface` pintado no próprio conteúdo. O `activityBackgroundTint` com essa cor aparecia amarelo no iOS 27.
- **Voltar na abertura fria:** `useGoBack` vai para a Início quando não há tela anterior; vale também ao apagar e arquivar o cartão. Não vai para o quadro porque ele também ficaria sem tela para voltar.
