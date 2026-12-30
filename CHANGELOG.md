# Changelog

Todas as mudanças do Pinny, da mais recente para a mais antiga, agrupadas por etapa do `todo.md`.
Cada item indica o commit em que entrou, para conferir no histórico do git (`git show <hash>`).

Formato baseado no [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/). Tipos: **Adicionado**, **Alterado**, **Corrigido**, **Removido**, **Infraestrutura** e **Documentação**.

---

## Unreleased

### Adicionado

- **Versão web do app, para a demonstração no portfólio:** `npm run build:demo` exporta as mesmas telas para o navegador, com quadro de exemplo, SQLite em WebAssembly e os dados guardados no navegador. Voz, calendário, lembretes e Live Activity ficam de fora. O app do iPhone não muda. (`55cfd16`)
- **Ícone e splash próprios (etapa 15, só iOS):** ícone do app nas versões clara, escura e tingida, e splash com os post-its sobre o creme do tema (`#FBF8F1`), no lugar dos do modelo do Expo. (`a5ec946`)
- **Live Activity na tela bloqueada (etapa 13, só iOS):** o cartão com prazo próximo (até 24 h) aparece na tela bloqueada, no estilo pastel do app, com o tempo que falta, o checklist e a barra de progresso; tocar nele abre o cartão (a conferir no iPhone). A Dynamic Island mostra o mínimo exigido pelo iOS: ícone do Pinny e o tempo que falta. (`617088d`)
- Módulo local `live-activity` (ActivityKit) e extensão `PinnyLiveActivity` (WidgetKit), criada por config plugin (`plugins/withLiveActivity.js`), sem biblioteca nova. (`617088d`)
- "Apagar todos os meus dados" encerra a Live Activity que estiver na tela bloqueada. (`617088d`)
- **Configurações e privacidade (etapa 12):** tela de Ajustes com Notificações (ligar e desligar os lembretes), sincronização com o calendário, "Desfazer ao chacoalhar" (ligar e desligar), Política de privacidade, Termos de uso, Sobre (desenvolvedor, contato e versão), Licenças de código aberto, Exportar dados (JSON) e Apagar todos os meus dados. (`845a800`)
- Primeira abertura pede o nome ou apelido da saudação, guardado só no aparelho (preferência `userName`). (`845a800`)
- Exportar dados: arquivo JSON com pastas, quadros, colunas, cartões, etiquetas e checklists, entregue pela folha de compartilhar (sem fotos nem preferências). (`845a800`)
- Apagar todos os meus dados, com confirmação: cancela os lembretes, apaga o calendário "Pinny", esvazia o banco, limpa o histórico e, por último, apaga as fotos. Uma falha em uma parte não impede o resto e aparece num snackbar. (`845a800`)
- Componentes `PageHeader`, `SettingsRow` e `ToggleCard`, e a variante `danger` do `Button`. (`845a800`)
- **Polimento (etapa 14):** skeleton loading em Início, Busca, Modelos (só "Meus modelos") e Agenda (lista do dia), no mesmo padrão do quadro. O estado vazio e o "0 pastas" só aparecem depois da carga. Ajustes continua sem skeleton. (`6329ef9`)

### Alterado

- `syncReminders` aceita desligar os lembretes: com eles desligados, os agendados são cancelados. (`845a800`)
- `useShakeAvailability` lê a preferência "Desfazer ao chacoalhar". (`845a800`)
- O `CalendarSyncToggle` da Agenda passou a usar o `ToggleCard`. (`845a800`)
- Textos de permissão do `app.json` revisados e em português; o do calendário menciona o iCloud (pede `npx expo prebuild`). (`845a800`)
- Ajustes alinhado ao Figma: bloco de Sobre em lavanda, com a linha de ícone de nota; subtítulo das subtelas na margem; "Apagar todos os meus dados" com o ícone em vermelho e o título na cor normal; "Abrir Ajustes" e "Cancelar" sem fundo; tela de sucesso com o cabeçalho "Ajustes". (`6329ef9`)
- Folha de permissão do calendário: deixou de dizer que nada sai do celular e agora informa que o iCloud pode sincronizar o calendário "Pinny". (`6329ef9`)

### Corrigido

- Quadro: o aviso de cartão novo escondido diz se foi a busca, os filtros ou os dois. Antes, culpava os filtros mesmo com só a busca aberta. (`8183dd1`)
- **Versão web:** as telas respeitam a barra de status e o indicador de início do celular em que a demonstração abre no portfólio. (`5795ae3`)
- **Versão web:** o conteúdo da Início, de Modelos, da Agenda e de Ajustes rola por baixo da barra de status, que fica transparente, como no iPhone. (`3397acf`)
- Quadro: ao arrastar um cartão para fora da coluna, o "Adicionar cartão" não passa mais por cima do último cartão; a coluna encolhe junto com os cartões que sobem. GIF do README regravado com a correção.
- Live Activity (etapa 13): o cartão da tela bloqueada saía vazio, e a extensão caía quando havia checklist; na Dynamic Island aberta, faltavam o título e o prazo. (`4d029e5`)
- Live Activity: o fundo aparecia amarelo no iOS 27; agora é a cor `surface` do tema. (`4d029e5`)
- Live Activity: o tempo que falta aparece em português e sem segundos ("Faltam 19 min"; antes do iOS 18, contador numérico), e a pílula tem a largura do texto. Pede `npx expo prebuild` e novo build. (`4d029e5`)
- Cartão aberto pela Live Activity com o app fechado: "Voltar", apagar e arquivar levam à Início, em vez de deixar a pessoa presa na tela. (`4d029e5`)
- Saudação da Início: "Bem vindo" virou "Bem-vindo" (ortografia). (`6329ef9`)

### Infraestrutura

- Fluxos Maestro `06` a `11` (quadro e cartão, agenda, modelos, busca, base populada e apagar tudo com fotos e calendário) e o subfluxo `add-due-date`, com `.maestro/README.md` atualizado. Rodados no simulador iOS: 06 a 10 passaram; 11 passou com ressalvas (foto e interruptor do calendário tocados por posição). (`6329ef9`)
- Testes do ViewModel do quadro (`useBoardViewModel.test.ts`, 14 testes sobre o banco real). Lint, typecheck e 836 testes passando. (`6329ef9`)

### Documentação

- README em português e inglês reescrito: link para testar no navegador e GIFs no topo, decisões com o que pesou em cada uma, cargo atual, link do portfólio e próximos passos iguais aos do site. (`0318b13`)
- README do `mobile/Pinny` final, em pt-BR: arquitetura MVVM, decisões técnicas e limites. Pendente: os prints do simulador ainda não estão no repositório; o autor copia alguns e os embute. (`6329ef9`)
- README na raiz do repositório, em português e em inglês (`README.en.md`): telas, stack, arquitetura MVVM, decisões técnicas, limites e próximos passos. O README do `mobile/Pinny` ficou só com os comandos e os links. Resolve a pendência dos prints da etapa 14.
- Prints (Início, quadro, cartão, agenda, modelos e Live Activity) e GIFs (arraste entre colunas e Live Activity abrindo o cartão) em `docs/screenshots/`, feitos no simulador com a build de release e dados fictícios.
- Licença MIT em nome do autor na raiz, no lugar da licença do modelo do Expo em `mobile/Pinny`.

---

## 2026-11-09 — Selecionar cartões (etapa 6.5)

### Adicionado

- "Selecionar" no "…" do quadro liga o modo de seleção, como nas fotos do iOS: cada cartão ganha uma bolinha no canto e o toque marca e desmarca (marcado: fundo lavanda, borda roxa e check). O topo mostra "N selecionados" com a dica e troca o "…" por uma pílula de vidro "Cancelar". Enquanto seleciona, cartões e colunas não arrastam, o "puxar para excluir" fica desligado o nome da coluna não é renomeado (lápis bem apagado), e somem o "…" da coluna, o "Adicionar cartão" e a coluna "Adicionar coluna". As ações sobre os escolhidos vêm depois. (`813fe65`)
- Barra no pé do quadro durante a seleção, no estilo do Mail do iOS (círculos de vidro de 54 flutuando por cima do quadro, sem encolher as colunas, com ícones coloridos: Mover em roxo, Arquivar em azul e Apagar em vermelho; a barra da tela da pasta ficou igual, com o alfinete em roxo): Mover, Arquivar e Apagar (vermelho), apagados até marcar um cartão. "Mover" abre a folha "Mover N cartões para:" com as colunas do quadro e "Trocar" para escolher outro quadro (as etiquetas são levadas pelo nome e cor). Apagar pede confirmação. Cada ação entra no histórico como uma só, com aviso de desfazer. (`813fe65`)
- No modo de seleção, cada coluna mostra, ao lado da contagem, um "Selecionar todos" pequeno em roxo escuro que marca os cartões à mostra; com algum marcado, vira "Limpar" e desmarca só os daquela coluna. (`813fe65`)
- "Arquivados" no "…" do quadro, abaixo de "Nova coluna": tela provisória que lista os cartões arquivados do quadro numa coluna só de leitura (o desenho final vem do Figma). (`813fe65`)
- No "…" do quadro, "Selecionar cartões" virou "Selecionar" e o grupo do meio ficou só com o verbo: "Renomear", "Duplicar" e "Mover" (antes "Renomear quadro", "Duplicar quadro" e "Mover para outra pasta"). (`813fe65`)
- "Excluir" virou "Apagar" em todo o app: o item dos menus "…" (quadro, pasta e coluna) e do menu de contexto do quadro é só "Apagar", os alertas perguntam "Apagar o quadro/a coluna "X"?" com o botão "Apagar", os avisos dizem "Quadro apagado"/"Coluna apagada" e o desfazer ao chacoalhar mostra "Desfazer Apagar Quadro". (`813fe65`)
- Peças compartilhadas: `useSelection` (hook de seleção), `SelectionCheck` (bolinha, também usada pela tela da pasta) e `GlassTextButton` (pílula de vidro com texto). (`813fe65`)

---

## 2026-11-09 — Reordenar colunas

### Adicionado

- Reordenar colunas segurando o cabeçalho: uma cópia da coluna (cabeçalho e os 4 primeiros cartões, girada -3°, com borda roxa e sombra elevada) sobe para a camada por cima de tudo e segue o dedo nos dois eixos, com rolagem automática horizontal do quadro. As colunas deslizam para abrir a vaga tracejada "Solte para reorganizar", do tamanho da coluna. Ao soltar, a coluna verdadeira assume do mesmo ponto e assenta com uma mola quase sem quique, acompanhando a rolagem e já podendo ser rolada. A nova ordem é gravada na hora, com desfazer ("Movimento de Coluna") e o aviso "Coluna movida". (`ed3bfff`)

### Alterado

- "Duplicar quadro" abre a cópia no lugar do quadro atual; um quadro apagado com a tela aberta volta para a tela anterior. (`2c33968`)
- A legenda do quadro virou "Segure um cartão ou uma coluna para mudar a ordem." (`ed3bfff`)

### Removido

- "Reorganizar colunas" saiu do "…" do quadro: as colunas são reordenadas segurando o cabeçalho, e "Mover para trás/frente" no menu da coluna continua como alternativa sem gesto. (`ed3bfff`)

### Corrigido

- As folhas simples (renomear pasta, nova pasta, novo quadro, nova coluna, mover cartão) ficavam em 40% da tela e expandiam para a tela toda com o teclado: agora têm a altura exata do conteúdo e só sobem junto com o teclado, com 32pt embaixo do botão. (`2c33968`)

---

## 2026-11-08 — Novo card da pasta e excluir quadro

### Adicionado

- Menu "…" do quadro: "Nova coluna" (mesma folha da coluna "Adicionar coluna"), "Excluir quadro" (alerta, volta para a tela anterior e desfazer), "Duplicar quadro" ("Nome (cópia)" logo depois do original, com etiquetas, colunas e cartões ativos, sem anexos, com desfazer) e "Mover para outra pasta" (folha nativa com as pastas; fixado, chega fixado só se a pasta tiver vaga; com desfazer). A folha abre na altura do conteúdo (40% a 60% da tela) e expande para a tela toda. (`54293eb`)

- Modo "Selecionar" na tela da pasta (primeira opção do "…", no lugar do "Fixar quadros"): seleção sem limite, como nas fotos do iOS, com check e borda roxa nos escolhidos; os fixados continuam em lavanda e com o alfinete. Embaixo, botões redondos de Liquid Glass: fixar (ou desafixar, com o alfinete riscado, quando só há fixados selecionados) à esquerda, em cinza-escuro, e excluir (lixeira vermelha) à direita. O "Fixar" só aparece se a pasta continuar com no máximo 3 fixados, contando os que já estão; a dica do topo explica o limite. Excluir vários quadros pede uma confirmação e vira uma ação só no histórico ("Exclusão de Quadros"). (`b22617c`)

- Excluir quadro: na tela da pasta, segurar um quadro abre o menu de contexto com "Excluir quadro" (vermelho, separado de "Fixar na Início" / "Desafixar"; também como ação do VoiceOver). O alerta nativo pede confirmação; o quadro sai com colunas, cartões (inclusive arquivados) e etiquetas, entra no histórico ("Exclusão de Quadro") e pode ser desfeito pelo chacoalhar ou pelo snackbar, voltando com os mesmos ids, posições e fixação. (`1e02a69`)

### Alterado

- Card da pasta na Início no novo layout do Figma: padding de 12, cabeçalho numa linha (ícone, nome, contador, alfinete roxo se fixada e "⋮"), quadros de 64 de altura com o ícone de colunas na cor da pasta (no lugar da miniatura desenhada) e grade com 8 de espaço. Entre as pastas, 20 de espaço. (`1e02a69`)
- Pastas com mais de 3 quadros terminam no bloco lavanda "Ver todos ›" (com ícone de pilha), do tamanho dos outros quadros, no lugar do link "+N ›", e não mostram mais o "+": o novo quadro fica no "⋮" da pasta ou dentro dela. (`1e02a69`)
- O menu ao segurar o quadro aparece sempre: com 3 fixados, fica só o "Excluir quadro". (`1e02a69`)
- Card da pasta: 4 a mais à esquerda no cabeçalho, linha fina entre o título e os quadros e 24 entre as pastas. O título do quadro em edição ficou só com uma linha roxa clara embaixo, sem borda nem fundo. (`54293eb`)
- Fixar um quadro novo na pasta tira do histórico a exclusão de um quadro fixado dela, para a pasta nunca passar de 3 fixados. (`1e02a69`)

### Corrigido

- Soltar o quadro bem quando o menu de contexto aparece (com a vibração) abria o quadro em vez de só mostrar o menu. (`1e02a69`)

---

## 2026-11-03 — Fixar pastas e quadros

### Adicionado

- Fixar pasta no topo da Início (no "⋮" da pasta, na Início): as fixadas vêm primeiro, da mais recente para a mais antiga, com um alfinete ao lado do nome (o nome longo corta antes dele); fixada, o menu mostra "Desafixar". No máximo 3 fixadas: com 3, o "Fixar no topo" some do menu das outras pastas. Nova coluna `pinned_at` em `folders` (migração `0003`). (`7966a5a`)
- Modo "Fixar quadros" no "…" da tela da pasta: círculo de seleção no canto de cada quadro (como a seleção de fotos do iOS), até 3 marcados em lavanda, topo com "Fixar N quadros", "Cancelar" e "Pronto". Os fixados aparecem primeiro também na grade da tela da pasta. (`7966a5a`)
- Fixar quadro na Início: na tela da pasta, segurar um quadro abre o menu de contexto nativo com "Fixar na Início" / "Desafixar" (também como ação do VoiceOver). A prévia da pasta na Início mostra primeiro os fixados e completa com os outros. No máximo 3 por pasta. Nova coluna `pinned_at` em `boards` (migração `0004`). (`7966a5a`)

### Alterado

- O fundo lavanda do bloco do quadro passou a marcar os quadros fixados (antes, o primeiro da pasta). O alfinete ao lado do nome aparece só na tela da pasta; na Início, fica só o lavanda. (`7966a5a`)
- "Apagar pasta" no "⋮" da Início virou "Excluir pasta", igual ao "…" da tela da pasta e ao resto do app. (`7966a5a`)

---

## 2026-11-03 — Pastas: menu de opções e prévia

### Alterado

- Card da pasta na Início: o lápis saiu e entrou o "⋮" com o menu nativo (Personalizar, Novo quadro, Fixar no topo e Apagar pasta, em vermelho). "Novo quadro" abre a mesma folha do "+". O "…" da tela da pasta ficou com as mesmas opções (Personalizar, Novo quadro, Fixar no topo e Excluir pasta); "Renomear pasta" saiu do menu. Tocar no nome da pasta no topo não edita mais ali mesmo: abre a mesma folha de "Personalizar" (futuro atalho para nome, cor e ícone). O título editável ganhou a opção de fazer outra ação no toque (`onTitlePress`); o quadro continua editando ali mesmo. Por enquanto, Personalizar abre a folha de renomear; Fixar e Apagar ainda não fazem nada. (`174e16d`)
- Pastas grandes na Início: o "+N quadros" (que parecia mais um quadro) virou o link "+N ›" em roxo, sem fundo, depois do "+" tracejado; N é quantos quadros ficaram de fora. O contador de quadros foi para baixo do nome da pasta, que agora usa a linha toda. (`174e16d`)
- O "…" simples da coluna virou o componente compartilhado `IconMenu` (também usado no "⋮" da pasta). (`174e16d`)

---

## 2026-11-03 — Pastas: criar quadro e tela da pasta

### Adicionado

- Início: botão "+" em cada pasta, sempre depois do último quadro (na pasta vazia, sozinho no lugar do aviso), com a borda tracejada da coluna "Adicionar coluna": um quadrado depois do último quadro e, na pasta vazia, a linha toda com "Criar o primeiro quadro". (`1f8d146`)
- Folha "Novo quadro" (`/folder/[folderId]/new-board`), aberta pelo "+" da pasta: mesma folha da "Nova pasta" (`NameSheet`), com ícone de quadro e o aviso "Ele vai ficar na pasta "X"". O quadro entra no fim da pasta, já com as colunas "Pendentes" e "Concluídas" (vazias), e abre logo em seguida. (`1f8d146`)
- Início: cada pasta mostra no máximo 3 quadros; com mais, a última vaga vira "+N quadros", que abre a nova tela da pasta. (`1f8d146`)
- Tela da pasta: todos os quadros em grade, busca pelo nome, "Novo quadro" no fim, renomear pasta no título e no "…" ("Excluir pasta" ainda sem ação), estado vazio "Nenhum quadro aqui ainda." com "Criar quadro" e skeleton enquanto carrega. O topo mostra o ícone da pasta no fundo pastel da cor dela, e o "Novo quadro" continua na grade mesmo quando a busca não acha nada. Nesse caso, a folha "Novo quadro" já abre com o nome buscado no campo, sem criar nada sozinha. (`1f8d146`)
- Ajustes (desenvolvimento): botões para criar pastas com 8 e 30 quadros. (`1f8d146`)

### Alterado

- O topo do quadro virou um componente compartilhado (`ScreenHeader`, com `EditableTitle` e `GlassMenu`), usado também pela tela da pasta. O `Input` ganhou a opção de esconder o rótulo (busca). (`1f8d146`)

---

## 2026-11-03 — Etapa 6.4 (filtro no quadro)

### Alterado

- Linha de filtros do quadro (entre o título e as colunas): sem filtro, atalhos de um toque ("Hoje", "Atrasados", "Alta") e "Filtros", que abre o modal; com filtro, um chip removível ("x") por filtro ligado e "Limpar". Sai a lupa e os chips "Todos os cartões" e "Por prazo". Os chips já ligam e desligam o filtro guardado, mas o quadro ainda não esconde os cartões. (`e501f17`)
- O filtro passou a valer no quadro: todas as colunas continuam, só com os cartões que passam; coluna esvaziada pelo filtro mostra "Nenhum cartão com esses filtros."; contador da coluna e subtítulo ("3 de 8 cartões") contam os visíveis. O arraste funciona com filtro ligado (a vaga visível vira a posição logo depois do vizinho visível). Cartão novo escondido pelo filtro mostra um aviso. O filtro vale só enquanto o quadro está aberto. (`e501f17`)
- Performance do filtro: os cartões escondidos continuam montados (só ficam invisíveis), então ligar e limpar o filtro não monta nem desmonta centenas de cartões; a troca roda em segundo plano (transição do React), e o skeleton aparece por cima das colunas se ela demorar mais de 150 ms. (`e501f17`)
- Trocar o filtro no meio do quique de um cartão: o quique acaba na hora; se o filtro esconde o cartão, ele some, senão vai direto para o lugar novo (antes aparecia no lugar errado e sumia). (`e501f17`)
- Renomear quadro saiu do ViewModel do quadro para `useBoardRename` (arquivo abaixo de ~200 linhas). (`e501f17`)
- Espaço entre o cabeçalho do quadro e a linha de filtros: 24pt (antes 20). (`e501f17`)
- Menu "…" do quadro: "Filtrar…" saiu (os filtros ficam na linha abaixo do título) e entrou "Buscar lembrete", com lupa, ainda sem ação. (`e501f17`)

---

## 2026-11-03 — Etapa 6.4 (modal de filtros)

### Adicionado

- Modal "Filtrar" (centralizado, aberto pelo "Filtrar…" do menu do quadro), seguindo o Figma "Filter panel open": prazo (Todos, Atrasados, Hoje, Próximos 7 dias, Sem prazo), prioridade, etiquetas do quadro, "Mostrar concluídos" e "Checklist pendente", com "Limpar" e "Mostrar N cartões" contando ao vivo. As regras do filtro são funções puras (`cardFilter.ts`). Ainda não esconde os cartões no quadro. (`da06653`)

---

## 2026-11-03 — Etapa 6.4 (menu e título do quadro)

### Adicionado

- Menu "…" do topo do quadro (menu nativo do iOS) em três grupos: Filtrar…, Selecionar cartões, Nova coluna, Reorganizar colunas · Renomear quadro, Duplicar quadro, Mover para outra pasta · Excluir quadro. Só "Renomear quadro" funciona por enquanto. (`f3aff4f`)
- Renomear o quadro direto no título (tocar no nome ou "Renomear quadro" no menu), com desfazer ("Renomeação de Quadro"). (`f3aff4f`)

### Alterado

- Botões de vidro (voltar, "…" e o "+" da Início) com 40pt e ícone de 20 (antes 45 e 22), mantendo a área de toque de 44pt. (`f3aff4f`)
- Título do quadro em 20 (token `header-title`, antes 22) e mais espaço entre o topo da tela e o cabeçalho (16pt, antes 8). (`f3aff4f`)
- A edição de título no lugar virou um hook compartilhado (`useInlineRename`), usado pela coluna e pelo quadro. (`f3aff4f`)

### Documentação

- Meta de desempenho da v1 definida: fluido até ~300 cartões por quadro num aparelho intermediário e sem travar com milhares. A virtualização (cartões e colunas) saiu da v1 e foi para o Roadmap (`CLAUDE.md`, `REGRAS.md` e `todo.md`).

---

## 2026-11-02 — Etapa 6.4 (performance)

### Adicionado

- Opção de desenvolvimento em Ajustes (só em `__DEV__`) para criar um quadro "superlotado" e testar a performance: 10 × 40 ou 20 × 100 cartões, com etiquetas, prioridades, prazos e checklists, gravados numa única transação. (`0aa3e71`)

### Alterado (performance do quadro)

- O objeto do arraste repassado às colunas e aos cartões tem identidade fixa: o cartão segurado saiu dele, e as ações do ViewModel passam por `useBoardActions` / `useStableCallback`. Segurar e soltar não redesenham mais o quadro inteiro. (`8ea4bff`)
- As animações de cada cartão dependem só dos valores que leem. Antes capturavam o objeto do arraste inteiro e rodavam a cada quadro, em todos os cartões. (`8ea4bff`)
- A recarga do banco reaproveita as colunas e os cartões que não mudaram (`toColumnItems`). (`8ea4bff`)
- As alturas dos cartões são gravadas em lote, uma vez por quadro de animação (`useHeightBatch`). (`8ea4bff`)
- Montagem progressiva: depois das 2 primeiras colunas, entra uma coluna por quadro. (`8ea4bff`)
- Excluir coluna: a coluna some da tela na hora, antes de gravar, e volta se a gravação falhar. O retrato dos cartões para o "Desfazer" passou a usar 3 consultas no total, em vez de 3 por cartão (o mesmo vale para "Duplicar coluna"). Desfazer a exclusão recria todos os cartões numa transação só. (`85045e9`)
- Duplicar coluna e desfazer exclusão gravam os cartões com um INSERT por tabela (em lotes), em vez de até quatro por cartão. (`85045e9`)

### Corrigido

- Os avisos de mudança do banco (um por linha alterada) viram uma recarga só, 50 ms depois do último (`db/changes.ts`), para o quadro, a Início e a Busca. Antes, duplicar uma coluna de 40 cartões recarregava cada tela ~80 vezes (3 a 5 s travado). (`85045e9`)
- Coluna que entra no meio do quadro (duplicada ou devolvida pelo "Desfazer") não desmonta mais a última coluna por um quadro: a montagem progressiva só vale na abertura. (`8ea4bff`)

### Documentação

- `todo.md`: item de performance detalhado, com o lembrete da virtualização e da paginação da montagem (cartões por coluna e colunas).
- `CLAUDE.md`: regras de performance do quadro (nunca capturar `drag`/`column` inteiro em worklets de animação).
- `todo.md`: refatoração do `useBoardDrag.ts` (252 linhas) como item pendente da 6.4.
- Este `CHANGELOG.md`, com todo o histórico desde 2026-10-26.

---

## 2026-11-02 — Etapas 6.3 e 6.4

### Adicionado

- **Skeleton loading do quadro**, com shimmer no estilo do YouTube: uma faixa de brilho contínua entre todas as barras, parada com "Reduzir movimento". Mostra o título, 2 filtros e 2 colunas com 4 e 3 cartões. Componentes reutilizáveis `SkeletonGroup` / `SkeletonBar`. (`0ed204a`)
- Transição cruzada do skeleton para o conteúdo e montagem das colunas em duas etapas. (`0ed204a`)
- Soltar um cartão na coluna "Adicionar coluna" abre a folha "Nova coluna" e leva o cartão para ela. Desfazer volta tudo numa ação só. (`49449b4`)
- **Criar coluna:** coluna "fantasma" tracejada no fim do quadro, com a folha nativa de nome. O quadro rola até a coluna nova. (`39a7966`)
- **Renomear coluna** direto no título (lápis ou nome), com desfazer. (`39a7966`)
- **Excluir coluna** (puxar e segurar, ou pelo menu) junto com os cartões. O alerta mostra quantos cartões vão junto, e desfazer restaura tudo. (`39a7966`)
- **Menu nativo da coluna** (`@expo/ui`): adicionar cartão, mover para trás/frente, duplicar e excluir. (`39a7966`)
- Cinco variações de estado vazio (ilustração + legenda), sem repetir entre colunas. (`39a7966`)
- `NameSheet` compartilhado entre as folhas de pasta e de coluna. (`39a7966`)

### Alterado

- Campo de texto em foco: só a borda e o ícone mudam de cor. (`39a7966`)
- Título das folhas com um pouco mais de espaço no topo. (`49449b4`)
- **Refatoração:** módulos do arraste divididos em arquivos de até ~200 linhas (`useDragValues`, `useBoardScroll`, `useDragSettle`, `useColumnAutoScroll`, `ColumnFooterArea`, `useCardAccessibilityActions`, `useInListBounce`, `cardSnapshots`). (`49449b4`)

### Corrigido

- O quique ao soltar não vaza mais por cima do quadro quando a coluna rola no meio dele. (`49449b4`)
- Renomear coluna não mostra mais o nome antigo por um instante. (`49449b4`)
- Aviso `WorkletEventHandler`: o manipulador de rolagem do quadro fica fora dos worklets. (`0ed204a`)

### Documentação

- Lembrete fixo no `todo.md` de perguntar sobre skeleton em toda tela nova que carrega dados. (`0ed204a`)

---

## 2026-10-30 — Etapa 6.2

### Adicionado

- **Arrastar cartões entre colunas:** o cartão segue o dedo nos dois eixos, a coluna de destino abre a vaga preenchida e a de origem fecha o espaço. (`a91b61a`)
- Rolagem lateral automática perto das bordas da tela e encaixe na coluna onde o cartão caiu. (`a91b61a`)
- Ações do VoiceOver "Mover para a coluna anterior/próxima" e a folha nativa "Mover para...". (`a91b61a`)
- Desfazer devolve o cartão à coluna e à posição anteriores. (`a91b61a`)
- Topo do quadro no layout do Figma: voltar, título e "…" na mesma linha, filtros e busca (só visual por enquanto), contador ao lado do menu da coluna e "Solte para reorganizar" na vaga. (`9332093`)

### Alterado

- Cartão arrastado inclinado -5° (anti-horário), como no Figma. (`9332093`)
- Botões de vidro reduzidos para 45pt no app inteiro. (`9332093`)
- Colunas vazias mantêm o tamanho ao receber um cartão. Puxar a coluna para baixo move a coluna inteira. (`a91b61a`)

### Corrigido

- O manipulador de rolagem da coluna fica fora dos worklets (aviso de cópia). (`4d1cc66`)

---

## 2026-10-29 — Etapa 6.1

### Adicionado

- **Quadro com dados reais:** colunas lado a lado, rolagem da coluna inteira com cabeçalho fixo. (`b50794f`)
- **Reordenar cartões** segurando e arrastando, na UI thread (Gesture Handler 3 + Reanimated 4): cópia inclinada por cima de tudo, vaga tracejada, vibração, rolagem automática e quique ao soltar. Respeita "Reduzir movimento". (`b50794f`)
- Só o cartão movido é gravado (posição decimal). Ações acessíveis "Mover para cima/baixo". (`b50794f`)
- **Desfazer ao chacoalhar:** histórico global de desfazer/refazer com o alerta nativo do iOS, respeitando o "Agitar para Desfazer" do sistema (módulo Expo local em Swift). Snackbar de dica no primeiro movimento. (`b50794f`)
- Puxar e segurar a coluna para excluir (só visual nesta etapa). (`b50794f`)
- Tabela de preferências (migração `0002`) e criação de cartão de exemplo para testes. (`b50794f`)

### Documentação

- Decisões de arraste, desfazer e preferências registradas; etapa 6.1 fechada. (`dbee68a`)

---

## 2026-10-28 — Etapas 4 e 5

### Adicionado

- **Navegação com Native Tabs** e Liquid Glass, com ícones vetoriais pré-coloridos (config plugin). (`a6df4a9`)
- Aba de busca com a barra nativa, para pastas e quadros. (`a6df4a9`)
- Tela Início com saudação, botão "+" de vidro e pastas com quadros. (`a6df4a9`)
- Folhas nativas do iOS para criar e renomear pasta. (`a6df4a9`)
- Ícone e cor da pasta (migração `0001`) e recarga automática quando o banco muda. (`a6df4a9`)
- Esqueletos das telas de quadro, modelos, agenda e ajustes; galeria de desenvolvimento em `/dev/gallery`. (`a6df4a9`)
- **Camada de dados local-first:** `expo-sqlite` + Drizzle (pastas, quadros, colunas, cartões, etiquetas, checklist e anexos), validação Zod em toda leitura, repositórios atrás de interfaces, posições decimais, retrato do cartão ao excluir, histórico de ações, status de prazo e tela de erro amigável nas migrações. (`325a2e5`)

### Removido

- `@gorhom/bottom-sheet`, trocado pelas folhas nativas. (`a6df4a9`)

### Documentação

- Decisões de dados e navegação registradas; etapas 4 e 5 fechadas. (`5985c9f`, `ab3059d`)
- PRs #2 e #3 mergeados na `main`. (`a1040c0`, `999b822`)

---

## 2026-10-27 — Etapas 0 a 3

### Adicionado

- **Biblioteca de componentes:** Button, Fab, Chip, Label, PriorityChip, Checkbox, Toggle, ProgressBar, Input, BottomSheet, Card, Column, EmptyState e Snackbar, com ícones Lucide e o hook `useReducedMotion`. (`f4267e4`)
- **Tema:** paleta e tokens semânticos (com ajustes de contraste AA), sombras, escala tipográfica, tokens de animação, fonte Nunito embutida (licença OFL) e NativeWind 4 lendo só `src/theme`. (`3ed91ce`)

### Infraestrutura

- Template do Expo limpo e pastas MVVM criadas. Bundle id `com.enzofelyx.pinny`, só tema claro. (`28bf4f4`)
- ESLint e Prettier com as regras do projeto (sem cor solta, sem estilo inline, sem `any`, sem `console.log`). (`b7dc680`)

### Documentação

- Paleta do Figma registrada, iOS first e testes adiados. Etapas 0 a 3 fechadas. (`f176063`, `1b47bc6`, `8f58b84`, `6bcb757`)
- PR #1 mergeado na `main`. (`041e28b`)

---

## 2026-10-26 — Ferramentas

### Infraestrutura

- ECC (Everything Claude Code) instalado e enxugado para o escopo React Native. A pasta `.claude/` saiu do git. (`b7845f1`, `be78b58`, `8b1b1b2`, `c4fc836`, `5d39d28`)

### Documentação

- Reinstalação do ECC apontando para o repositório `ecc-rn-setup`. (`85f495a`)
