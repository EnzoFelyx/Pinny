# Funcionalidades e telas (seções 5 e 6)

> Parte do `CLAUDE.md` do Pinny, separada para economizar tokens. Leia quando: o que cada funcionalidade e tela da v1 deve fazer.

## 5. Funcionalidades

### 5.1 Quadro kanban

- **Colunas customizáveis:** criar, renomear (título editável) e excluir. Cada coluna mostra um contador de cards.
- **Muitos cartões por quadro**, com meta medível (decisão de 2026-11-03): fluido a 60fps até **~300 cartões por quadro** num aparelho intermediário e, com milhares (teste do quadro superlotado), sem travar nem fechar. O uso real de lembretes e rotina fica bem abaixo disso. Virtualização ficou para depois da v1 (seção 10).
- **Arrastar cards** dentro da mesma coluna e entre colunas, com animação fluida.
- **Reordenar colunas** com "hold & drop": segurar e arrastar.
- **Arraste em lote:** modo de seleção múltipla para mover vários cards juntos.
- Botão **"+ Adicionar coluna"** ao final das colunas.

### 5.2 Card completo

- Título e descrição.
- **Etiquetas coloridas** (as etiquetas podem ter cores; só as colunas é que não).
- **Prioridade:** baixa, média ou alta.
- **Data e horário**, com lembrete e notificação.
- **Checklist de subtarefas**, com barra de progresso.
- **Anexos de foto**, pela câmera ou pela galeria.
- Coluna/status atual.

### 5.3 Prazo visual

O post-it muda de aparência conforme o prazo:

1. **Normal:** aparência padrão.
2. **Prazo próximo:** borda ou selo de alerta suave.
3. **Vencido:** destaque discreto.

O visual deve continuar amigável. Nada de vermelho agressivo.

### 5.4 Pastas de quadros (kanban por pipeline)

- O usuário organiza **vários quadros kanban dentro de pastas**.
- Pastas e quadros têm **título editável**.

### 5.5 Templates

- **Templates prontos** de quadro. Exemplos: Estudos, Tarefas da semana, Projeto pessoal, Viagem.
- Opção de criar um **template personalizado**.

### 5.6 Calendário

- Visões **mensal e semanal**.
- Os cards aparecem como **mini post-its** nos dias correspondentes.
- **Sincronização com o calendário do celular** (toggle).

### 5.7 Agendamento por voz com IA

- O usuário fala, e a IA configura o card: **título, descrição, data/horário e coluna/status**.
- Fluxo da tela:
  1. Botão de microfone grande no centro, com animação de onda sonora.
  2. Transcrição da fala exibida abaixo.
  3. Prévia do card preenchida pela IA.
  4. Botões **"Confirmar"** e **"Editar"**.
- A IA nunca cria o card sozinha: o usuário sempre confirma antes.

### 5.8 Automações simples por coluna

Exemplos de regras:

- "Ao mover para **Concluído**, marcar todo o checklist."
- "Arquivar cards concluídos após **X dias**."

### 5.9 Desfazer ao chacoalhar (shake to undo)

Chacoalhar o celular desfaz a última ação (ex.: mover, excluir ou editar um card). Precisa haver um histórico de ações e uma confirmação visual amigável.

### 5.10 Widgets e Live Activities

- **Na v1 entra só a Live Activity, no iPhone** (decisão do autor, 2026-12-21).
- **Live Activity** (iOS) na tela bloqueada, exibindo um card com prazo próximo, com a Dynamic Island mínima que o iOS exige.
- **Widget de tela inicial** (pequeno e médio): saiu da v1, porque não tem tela no Figma. Ver o roadmap.
- Mesmo estilo pastel do app.
- Exige código nativo (Swift para iOS, Kotlin para Android). O autor já tem experiência com integrações nativas e estuda as duas linguagens.

---

## 6. Telas

1. **Início / Pastas de quadros:** lista de pastas com prévia dos quadros. Botão flutuante "+" cria pasta ou quadro.
2. **Templates de quadro:** galeria de modelos prontos e opção "Criar template personalizado".
3. **Quadro kanban (tela principal):** colunas lado a lado com scroll horizontal. Inclui arrastar cards, reordenar colunas, seleção múltipla, estados de prazo e "+ Adicionar coluna".
4. **Detalhe do card:** bottom sheet ou tela cheia, com todos os campos da seção 5.2.
5. **Criar card:** formulário simples, com botão de microfone em destaque.
6. **Agendamento por voz com IA:** fluxo da seção 5.7.
7. **Calendário:** visões mensal e semanal, com toggle de sincronização.
8. **Automações da coluna:** configuração das regras da seção 5.8.
9. **Configurações:** notificações, sincronização do calendário e "Desfazer ao chacoalhar" (toggle). **Sem opções de tema ou cor.** Também inclui os itens de privacidade e transparência listados no resumo da seção 12.
10. **Extras:** Live Activity na tela bloqueada.

As telas 3 (quadro) e 4 (detalhe do card) são as mais importantes e devem receber mais cuidado.
