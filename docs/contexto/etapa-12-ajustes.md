# Etapa 12: telas de Ajustes e Primeiro acesso

> Medidas, cores e textos lidos do Figma em 2026-12-21 (arquivo `wfGj6T0xiY95z4AQ8dP3zT`, seção "Pinny · 07 · Ajustes", node `207:85`), porque o `megabrain run` não acessa o Figma. Leia quando: etapa 12.

**Skeleton:** nenhuma tela desta etapa usa skeleton loading (2026-12-21).

**Imagens:** as 9 telas de Ajustes estão em `docs/contexto/etapa-12/` (390×844, uma por arquivo). Abra a da tela antes de implementá-la. Primeiro acesso não tem imagem: siga a descrição.

## Como traduzir para o app

- Use os tokens de `src/theme/`, nunca os hex daqui. Correspondência: `#FBF8F1` `background`, `#FFFEFB` `surface`, `#39352F` `textPrimary`, `#6F6A62` `textSecondary`, `#776098` `primary`, `#EAE1F4` `lavender`, `#DDEDE2` `mint`, `#DDEAF2` `babyBlue`, `#F6DECE` `peach`, `#F6EDBE` `butter`, `#E8E2D8` `border`.
- O botão de apagar é `#934638` no Figma, que não existe no tema: use `alert`. Sombra do Figma `0 4 14` a 7%: use `shadow-card`. Altura de linha do Figma 1,26: use a do app (1,35).
- Tamanhos de texto: use a classe mais próxima da escala do app; não crie tamanho novo sem necessidade.
- Reaproveite `ScreenHeader`, `OptionRow`, `ToggleRow`, `Toggle`, `Button`, `SheetLayout`, `Input` e `GlassIconButton` antes de criar componente.
- Barra de status, indicador de início e barra de abas são do sistema: não desenhe. A aba usa as Native Tabs que já existem.

## Peças comuns

- **Página:** fundo `background`, 24 de margem lateral. Subtelas têm botão voltar redondo de 40 (ícone 20) + título de 24 ExtraBold, com 12 entre eles; o subtítulo, quando existe, é 14 Medium em `textSecondary`, 12 abaixo.
- **Linha:** cartão `surface`, raio 18, padding 12, sombra; ícone de 20 num quadrado de 40 com raio 13 na cor do acento (ícone em `primary`; a lixeira em `alert`); texto de 16 ExtraBold; descrição opcional de 13 Medium em `textSecondary`; seta de 16 ou toggle de 44×28 à direita; 12 entre as partes.
- **Bloco de mensagem:** fundo no acento, raio 24, padding 22, centralizado, 14 entre itens; ícone de 34 num cartão `surface` de 80×76, raio 22; título de 23 ExtraBold; texto de 15 Medium.
- **Botão:** altura 50, raio 17, texto de 15 ExtraBold. Primário em `primary`; secundário sem fundo, com texto `primary`.

## Telas

**Ajustes** (`207:2412`, `01-ajustes.png`): título "Ajustes", subtítulo "Preferências e dados.". Linhas com 8 entre elas, todas com seta:

| Linha | Ícone | Acento |
|---|---|---|
| Notificações | sino | `lavender` |
| Sobre o Pinny | nota | `mint` |
| Privacidade | escudo | `babyBlue` |
| Termos | documento | `lavender` |
| Licenças | documento | `butter` |
| Exportar dados | download | `mint` |
| Apagar todos os meus dados | lixeira | `peach` |

**Notificações** (`207:86`, `02-notificacoes.png`): "Escolha quais avisos quer receber.". Linhas com toggle, 12 entre elas:
- "Lembretes de cartões" / "Avisos no horário escolhido no cartão." (sino, `lavender`, ligado)
- "Prazos de cartões" / "Avisos ligados às datas dos cartões." (nota, `butter`, desligado)
- Bloco `lavender`, raio 20, padding 16, alinhado à esquerda: "Não está recebendo avisos?" (16 ExtraBold), "Confira se as notificações do Pinny estão permitidas nos Ajustes do iPhone." (14 Medium) e o botão secundário "Abrir Ajustes".

**Sobre o Pinny** (`207:89`, `03-sobre.png`): bloco `lavender`, ícone de nota, "Organize do seu jeito", "O Pinny é um kanban de post-its digitais para reunir ideias, tarefas e planos.". Embaixo, a linha "Licenças" / "Créditos e componentes de terceiros" (documento, `lavender`).

**Privacidade** (`207:92`, `04-privacidade.png`): "Informações sobre o uso de dados.". Bloco `babyBlue`, raio 20, padding 16, à esquerda, 9 entre itens: escudo de 28, "Política de privacidade" (20 ExtraBold) e o texto (15 Medium). No Figma o texto é provisório ("O texto oficial será inserido aqui.").

**Termos** (`207:95`, `05-termos.png`): "Condições de uso do Pinny.". Mesmo formato, em `lavender`, com ícone de documento e "Termos de uso". Texto provisório no Figma.

**Licenças** (`207:98`, `06-licencas.png`): "Créditos e licenças de terceiros.". Mesmo formato, em `mint`, com ícone de documento e "Créditos e licenças". Texto provisório no Figma.

**Exportar dados** (`207:101`, `07-exportar.png`): bloco `babyBlue`, ícone de download, "Uma cópia para você", "Exporte seus quadros, pastas e cartões."; botão primário "Exportar dados".

**Apagar dados, confirmação** (`207:104`, `08-apagar-confirmacao.png`): folha de baixo sobre Ajustes, `surface`, raio 24 em cima, 24 de margem lateral, 12 entre itens. "Apagar todos os meus dados?" (24 ExtraBold), "Você vai apagar suas pastas, quadros e cartões. Essa ação não pode ser desfeita." (15 Medium), botão "Apagar todos os meus dados" em `alert` com texto `textOnPrimary`, e "Cancelar" secundário.

**Apagar dados, sucesso** (`207:107`, `09-apagar-sucesso.png`): bloco `mint`, ícone de check, "Seus dados foram apagados", "Você pode começar de novo quando quiser."; botão primário "Voltar ao Início".

**Primeiro acesso** (`76:3477` vazio, `76:3636` preenchido): janela `surface` sobre a Início escurecida (`overlay`), raio 24, padding 24, 24 de margem lateral, sombra `lifted`, acima do teclado. Título de 22 ExtraBold, texto de 14 Medium, campo de 52 com raio 18 e foco em `primary`, botão primário de 52 com raio 18. O Figma está em inglês e fala em "assistant"; o app usa os textos do item 3 abaixo. O frame vazio não foi lido: botão desabilitado sem nome é suposição.

## Onde o Figma não cobre o escopo (decidido em 2026-12-21)

1. **Calendário e "Desfazer ao chacoalhar"** estão no `todo.md`, mas não aparecem em Ajustes no Figma. Ficam em duas linhas com toggle logo abaixo de "Notificações", no mesmo formato de linha. O calendário reaproveita o `CalendarSyncToggle`.
2. **"Prazos de cartões"**: hoje o app só tem um aviso por cartão, o lembrete. Não criar esse segundo toggle na v1 e deixar só "Lembretes de cartões".
3. **Primeiro acesso em português.** Textos: "Como posso te chamar?", "O Pinny usa esse nome para te dar oi. Ele fica só no seu aparelho.", campo "Nome ou apelido" e botão "Continuar".
4. **Política e termos.** O Claude escreve um rascunho a partir de `privacidade.md`, para o autor revisar antes de publicar.
5. **Sobre** precisa também de desenvolvedor, contato e versão (`todo.md`), que o Figma não mostra. Três linhas de texto abaixo da mensagem: "Enzo Felix", "enzofelyx@gmail.com" (decisão do autor) e a versão lida do app, nunca escrita à mão. O e-mail fica numa única constante, também usada na política e nos termos, porque pode ser trocado antes de publicar.

## Alinhamento ao Figma (2026-12-22)

- **Sobre o Pinny:** o bloco fica em `lavender`, com a linha "Licenças" e o ícone de nota no título.
- **Subtelas:** com o botão de voltar, o subtítulo fica embaixo do título, na margem (`PageHeader`).
- **Apagar todos os meus dados:** só o ícone de lixeira fica em `alert`; o título segue em `textPrimary`.
- **"Abrir Ajustes" (Notificações) e "Cancelar" (folha de apagar):** botão `ghost`, sem fundo.
- **Tela de sucesso do apagar:** cabeçalho "Ajustes" e subtítulo "Preferências e dados.".
- **Skeleton:** continua fora desta etapa (2026-12-21). Ajustes não carrega dados.
