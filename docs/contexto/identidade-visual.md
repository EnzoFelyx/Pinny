# Identidade visual e componentes (seções 4 e 7)

> Parte do `CLAUDE.md` do Pinny, separada para economizar tokens. Leia quando: telas, cores, tipografia, ícones, cartões e componentes base.

## 4. Identidade visual

### Paleta

- **Uma única paleta pastel clara** usada no app inteiro.
- **Fundo:** off-white quente (creme bem suave).
- **Cores de apoio (acentos):** lavanda, menta, pêssego, azul-bebê e amarelo-manteiga. Usadas em etiquetas, botões e destaques.
- **Colunas:** todas com um mesmo tom pastel neutro e suave sobre o fundo.

#### Valores (extraídos do Figma em 2026-10-27) ✅

Lidos das camadas da biblioteca (node `3:46232`), com dois ajustes de contraste aprovados pelo autor (marcados com ⚠️). Vão para `src/theme/colors.ts` na etapa 2.

| Token (uso) | Hex | Observação |
|---|---|---|
| `background` (fundo creme) | `#FBF8F1` | |
| `surface` (cartões, inputs, bottom sheets) | `#FFFEFB` | |
| `columnBackground` | `#EFECE5` | |
| `border` (bordas decorativas, trilho da barra, botão desabilitado) | `#E8E2D8` | 1,28:1, só decorativo |
| `borderStrong` (borda de input, trilho do toggle desligado) | `#8B867E` | Não existe no Figma. Criado para passar 3:1: 3,06 a 3,58:1 |
| `textPrimary` | `#39352F` | 10,3 a 12,1:1 |
| `textSecondary` | `#6F6A62` | ⚠️ Figma usa `#827C73` (3,5 a 4,1:1, reprovado). Ajustado para 4,55 a 5,3:1 |
| `primary` (botão, FAB, toggle, checkbox, progresso) | `#776098` | Texto `surface` sobre ele: 5,32:1 |
| `onSecondary` (texto do botão secundário) | `#604A80` | 6,5:1 sobre `secondary` |
| `secondary` (fundo do botão secundário) | `#F2ECF7` | |
| `lavender` | `#EAE1F4` | Acento (etiquetas, seleção) |
| `mint` | `#DDEDE2` | Acento (etiquetas, prioridade baixa, concluído) |
| `peach` | `#F6DECE` | Acento (etiquetas, prioridade alta, atrasado) |
| `babyBlue` | `#DDEAF2` | Acento (etiquetas) |
| `butter` | `#F6EDBE` | Acento (etiquetas, prioridade média, prazo próximo) |
| `alert` (prioridade alta, prazo vencido) | `#9E4D42` | ⚠️ Figma usa `#A95246` (4,08:1 sobre pêssego, reprovado). Ajustado para 4,52:1 |
| `disabledBackground` (botão desabilitado) | `#EFECE5` | Igual ao Figma; texto `textDisabled` sobre ele: 4,55:1 |
| `inverseSurface` / `onInverseSurface` / `inverseAction` (snackbar) | `#39352F` / `#FFFEFB` / `#EAE1F4` | Não existe no Figma. Texto 12,1:1; ação 9,6:1 |
| `illustrationLine` (linhas do post-it do estado vazio) | `#8A622D` | |
| `lavenderInk` / `mintInk` / `peachInk` / `babyBlueInk` / `butterInk` (ícone e miniatura da pasta) | `#776098` / `#537360` / `#9E4D42` / `#4F6F86` / `#8A622D` | Versão escura de cada acento. `#537360` vem do Figma; `#4F6F86` foi criado. Todos ≥ 4,4:1 nas superfícies |

Sombras (cor base `rgb(81, 68, 53)`):

- Cartão parado: `0 4 6`, opacidade **0,05**.
- Cartão arrastado / elevado: `0 12 24`, opacidade **0,15**.

Texto sobre os acentos pastéis usa sempre `textPrimary` (9,4 a 10,3:1).

> ⚠️ **Atenção ao contraste:** tons pastéis costumam ter contraste baixo. Texto e ícones **nunca** devem ser pastéis sobre fundo pastel. O pastel fica no fundo e nas superfícies; textos usam tons escuros. Ver regra 14 da seção 12.

### Forma e espaçamento

- Cantos bem arredondados: **16 a 24px**.
- Sombras suaves e difusas.
- Bastante respiro entre os elementos.

### Tipografia

- Fonte do app: **Nunito** ✅ (sans-serif arredondada e amigável, licença SIL OFL).
- Títulos em peso **ExtraBold (800)**, como no Figma (decidido em 2026-10-27; substitui o "semibold" anterior).
- Pesos usados: Medium (500), Bold (700) e ExtraBold (800). Embutidos no binário pelo plugin `expo-font` (pacote `@expo-google-fonts/nunito`). Licença em `mobile/Pinny/assets/fonts/LICENSE-Nunito-OFL.txt`.
- Altura de linha: **1,35** em todos os textos.
- Escala (`src/theme/typography.ts`, vira as classes `text-<nome>`): `display` 26, `title` 22, `subtitle` 17, `card-title` 15, `label` 13 e `tag` 12 em ExtraBold; `body` 14 e `caption` 12 em Medium. Cada classe já define tamanho, altura de linha e fonte.
- **Tamanho mínimo: 12px.** O Figma usa 11px em etiquetas, chips e prazo; no app esses textos usam 12px.

### Ícones e ilustrações

- Ícones com **traço arredondado**.
- **Microilustrações** simples e fofas nos estados vazios.
  - Exemplo de texto: "Nenhum card aqui ainda, que tal criar o primeiro?"

### Cards

- Visual de **post-it levemente arredondado**.
- Ao ser arrastado, o card fica **levemente inclinado e elevado, com sombra maior**.

## 7. Biblioteca de componentes

O design prevê componentes reutilizáveis. Implemente-os como componentes React Native isolados e consistentes:

- Card (post-it)
- Coluna
- Etiqueta
- Chip de prioridade
- Botão primário e botão secundário
- Botão flutuante (FAB)
- Input
- Toggle
- Barra de progresso
- Bottom sheet
