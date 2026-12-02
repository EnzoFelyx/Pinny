// Textos da interface. O nome do app também está no app.json (único outro lugar).
// Na UI usamos "cartão"; no código, "card".
export const ptBR = {
  appName: 'Pinny',
  common: {
    undo: 'Desfazer',
    back: 'Voltar',
    renameLaterHint: 'Depois você pode mudar o nome.',
    databaseError:
      'Não conseguimos abrir seus quadros agora. Feche o Pinny e abra de novo, por favor.',
    loadError: 'Não conseguimos carregar suas pastas. Tente de novo em instantes.',
    saveError: 'Não deu para salvar agora. Tente de novo, por favor.',
    save: 'Salvar',
    comingSoon: 'Esta tela chega em breve por aqui.',
  },
  tabs: {
    home: 'Início',
    templates: 'Modelos',
    calendar: 'Agenda',
    settings: 'Ajustes',
    search: 'Buscar',
  },
  folders: {
    greeting: (name: string) => `Bem vindo, ${name}!`,
    createFolderA11y: 'Criar pasta',
    sectionTitle: 'Minhas pastas',
    folderCount: (count: number) => (count === 1 ? '1 pasta' : `${count} pastas`),
    boardCount: (count: number) => (count === 1 ? '1 quadro' : `${count} quadros`),
    folderSummary: (title: string, count: number, isPinned: boolean) =>
      `Pasta ${title}${isPinned ? ', fixada' : ''}, ${count === 1 ? '1 quadro' : `${count} quadros`}`,
    folderOptionsA11y: (title: string) => `Opções da pasta ${title}`,
    folderMenu: {
      customize: 'Personalizar',
      newBoard: 'Novo quadro',
      pin: 'Fixar no topo',
      unpin: 'Desafixar',
      archive: 'Arquivar',
      unarchive: 'Desarquivar',
      delete: 'Apagar',
    },
    openBoardA11y: (title: string, isPinned: boolean) =>
      `Abrir o quadro ${title}${isPinned ? ', fixado na Início' : ''}`,
    selectBoardA11y: (title: string, isPinned: boolean) =>
      `${title}${isPinned ? ', fixado na Início' : ''}`,
    pinBoard: 'Fixar na Início',
    unpinBoard: 'Desafixar',
    // Segurar o quadro na tela da pasta: apagar com confirmação e desfazer.
    deleteBoard: 'Apagar',
    deleteBoardTitle: (title: string) => `Apagar o quadro "${title}"?`,
    deleteBoardMessage: 'As colunas e os cartões dele também serão apagados.',
    deleteBoardsTitle: (count: number) => `Apagar ${count} quadros?`,
    deleteBoardsMessage: 'As colunas e os cartões deles também serão apagados.',
    deleteBoardConfirm: 'Apagar',
    deleteBoardCancel: 'Cancelar',
    boardDeleted: 'Quadro apagado',
    boardsDeleted: (count: number) => `${count} quadros apagados`,
    // "Apagar" do "⋮" da pasta (Início) e do "…" da tela da pasta.
    deleteFolderTitle: (title: string) => `Apagar a pasta "${title}"?`,
    deleteFolderMessage: (boardCount: number) =>
      boardCount === 1
        ? 'O quadro dela, com as colunas e os cartões, também vai embora.'
        : `Os ${boardCount} quadros dela, com as colunas e os cartões, também vão embora.`,
    folderDeleted: 'Pasta apagada',
    // "Arquivar" do "⋮" da pasta (Início) e do "…" da tela da pasta; "Desarquivar" na tela das
    // pastas arquivadas e no quadro de uma pasta arquivada.
    folderArchived: 'Pasta arquivada',
    folderUnarchived: 'Pasta desarquivada',
    // Botão das pastas arquivadas na Início (só com alguma pasta arquivada).
    archivedCount: (count: number) => (count === 1 ? '1 arquivada' : `${count} arquivadas`),
    archivedFoldersA11y: (count: number) =>
      count === 1 ? 'Pastas arquivadas, 1 pasta' : `Pastas arquivadas, ${count} pastas`,
    archivedScreen: {
      title: 'Pastas arquivadas',
      empty: 'Nenhuma pasta arquivada. Quando você arquivar uma, ela espera por você aqui.',
    },
    // Quadro de uma pasta arquivada: só para ver.
    readOnlyBoard: {
      subtitle: (folderTitle: string) => `${folderTitle} · pasta arquivada`,
      notice: 'Esta pasta está arquivada. Para mexer no quadro, desarquive a pasta.',
      unarchive: 'Desarquivar pasta',
    },
    createBoardA11y: (folderTitle: string) => `Criar um quadro na pasta ${folderTitle}`,
    createFirstBoard: 'Criar o primeiro quadro',
    // Última vaga da pasta na Início quando há quadros de fora (abre a tela da pasta).
    seeAll: 'Ver todos',
    moreBoardsA11y: (title: string, total: number) => `Ver os ${total} quadros da pasta ${title}`,
    // Tela da pasta (todos os quadros).
    folderScreen: {
      newBoard: 'Novo quadro',
      searchLabel: 'Buscar quadro',
      searchPlaceholder: 'Buscar quadro pelo nome',
      empty: 'Nenhum quadro aqui ainda.',
      createBoard: 'Criar quadro',
      noResults: (query: string) => `Nenhum quadro com "${query}".`,
      options: 'Opções da pasta',
      customize: 'Personalizar pasta',
      // Modo "Selecionar" (como a seleção de fotos do iOS): fixar ou apagar os escolhidos.
      select: 'Selecionar',
      selectionTitle: (count: number) =>
        count === 0
          ? 'Selecionar quadros'
          : count === 1
            ? '1 selecionado'
            : `${count} selecionados`,
      selectionHint: 'Toque nos quadros para selecionar.',
      pinLimitHint: (limit: number) => `A Início mostra até ${limit} quadros fixados por pasta.`,
      pinSelectedA11y: 'Fixar os quadros selecionados na Início',
      unpinSelectedA11y: 'Desafixar os quadros selecionados',
      deleteSelectedA11y: 'Apagar os quadros selecionados',
      cancel: 'Cancelar',
      customizeHint: 'Toque duas vezes para personalizar.',
      archive: 'Arquivar',
      delete: 'Apagar',
      loading: 'Carregando a pasta',
    },
    newBoard: {
      title: 'Um novo quadro para organizar',
      folderNotice: (folderTitle: string) => `Ele vai ficar na pasta "${folderTitle}".`,
      label: 'Nome do quadro',
      placeholder: 'Viagem de julho',
      submit: 'Criar quadro',
      // Colunas com que todo quadro novo começa (vazias).
      defaultColumns: ['Pendentes', 'Concluídas'],
    },
    empty: 'Nenhuma pasta ainda. Que tal criar a primeira?',
    emptyFolder: 'Esta pasta ainda não tem quadros.',
    noResults: (query: string) => `Nenhum quadro encontrado para "${query}".`,
    newFolderTitle: 'Um lugar para seus quadros',
    folderNameLabel: 'Nome da pasta',
    folderNamePlaceholder: 'Minha próxima ideia',
    createFolder: 'Criar pasta',
    renameFolderTitle: 'Renomear pasta',
  },
  search: {
    title: 'Buscar',
    placeholder: 'Pastas e quadros',
    hint: 'Digite o nome de uma pasta ou de um quadro para encontrá-lo.',
  },
  templates: {
    title: 'Modelos',
  },
  history: {
    shakeHint: 'Experimente chacoalhar para desfazer a ação',
    // Nomes das ações nos alertas, como no iOS ("Desfazer Digitação").
    actions: {
      moveCard: 'Movimento',
      createCard: 'Criação',
      createColumn: 'Nova Coluna',
      deleteColumn: 'Apagar Coluna',
      moveColumn: 'Movimento de Coluna',
      duplicateColumn: 'Duplicação de Coluna',
      renameColumn: 'Renomeação de Coluna',
      renameBoard: 'Renomeação de Quadro',
      deleteBoard: 'Apagar Quadro',
      deleteBoards: 'Apagar Quadros',
      deleteFolder: 'Apagar Pasta',
      archiveFolder: 'Arquivar Pasta',
      unarchiveFolder: 'Desarquivar Pasta',
      archiveCards: 'Arquivar Cartões',
      archiveCard: 'Arquivar Cartão',
      deleteCard: 'Apagar Cartão',
      editCard: 'Edição de Cartão',
      editChecklist: 'Edição do Checklist',
      addPhoto: 'Foto Anexada',
      deletePhoto: 'Apagar Foto',
      setCover: 'Troca de Capa',
      unarchiveCards: 'Desarquivar Cartões',
      deleteCards: 'Apagar Cartões',
      moveCards: 'Movimento de Cartões',
      duplicateBoard: 'Duplicação de Quadro',
      moveBoard: 'Movimento de Quadro',
    },
    undoAction: (actionName: string) => `Desfazer ${actionName}`,
    redoAction: (actionName: string) => `Refazer ${actionName}`,
    undo: 'Desfazer',
    redo: 'Refazer',
    cancel: 'Cancelar',
    undoError: 'Não deu para desfazer ou refazer agora. Tente de novo, por favor.',
  },
  board: {
    // Modo "Selecionar cartões" (como a seleção de fotos do iOS).
    selection: {
      title: (count: number) =>
        count === 0
          ? 'Selecionar cartões'
          : count === 1
            ? '1 selecionado'
            : `${count} selecionados`,
      hint: 'Toque nos cartões para selecionar.',
      cancel: 'Cancelar',
      cancelA11y: 'Sair da seleção',
      // Ao lado da contagem de cada coluna: marca todos à mostra ou, com algum marcado, desmarca.
      // Em duas linhas, para ocupar pouco espaço ao lado da contagem.
      selectAll: 'Selecionar\ntodos',
      clear: 'Limpar',
      selectAllA11y: (column: string) => `Selecionar todos os cartões de ${column}`,
      clearA11y: (column: string) => `Limpar a seleção de ${column}`,
      // Barra de baixo: Mover, Arquivar e Apagar os selecionados.
      moveA11y: 'Mover os cartões selecionados',
      archiveA11y: 'Arquivar os cartões selecionados',
      deleteA11y: 'Apagar os cartões selecionados',
      deleteOneTitle: (title: string) => `Apagar o cartão "${title}"?`,
      deleteManyTitle: (count: number) => `Apagar ${count} cartões?`,
      deleteMessage: (count: number) =>
        count === 1
          ? 'As etiquetas, o checklist e as fotos dele também vão embora.'
          : 'As etiquetas, os checklists e as fotos deles também vão embora.',
      deleteConfirm: 'Apagar',
      cardsArchived: (count: number) =>
        count === 1 ? 'Cartão arquivado' : `${count} cartões arquivados`,
      cardsDeleted: (count: number) =>
        count === 1 ? 'Cartão apagado' : `${count} cartões apagados`,
      cardsMoved: (count: number, column: string) =>
        count === 1 ? `Cartão movido para ${column}` : `${count} cartões movidos para ${column}`,
    },
    // Tela "Arquivados" (… do quadro). A busca usa os textos de "search" abaixo.
    archived: {
      title: 'Arquivados',
      options: 'Opções dos arquivados',
      // "…" do topo. O "Ordenar" abre um submenu (a ordem dentro de cada seção); o item em uso
      // leva o check.
      menu: {
        search: 'Buscar',
        select: 'Selecionar',
        filter: 'Filtrar',
        sort: 'Ordenar',
        sortOptions: {
          recent: 'Mais recentes',
          oldest: 'Mais antigos',
        },
        deleteAll: 'Apagar todos',
      },
      // Cabeçalho de cada seção (coluna de origem), lido como botão de abrir/fechar.
      sectionA11y: (column: string, count: number) =>
        `${column}, ${count === 1 ? '1 cartão arquivado' : `${count} cartões arquivados`}`,
      // Linha de baixo do cartão: "Arquivado hoje, 10:20", "Arquivado ontem, 19:10" ou
      // "Arquivado em 16 nov".
      archivedAt: {
        today: (time: string) => `Arquivado hoje, ${time}`,
        yesterday: (time: string) => `Arquivado ontem, ${time}`,
        on: (date: string) => `Arquivado em ${date}`,
      },
      // O mesmo momento como valor da linha "Arquivado" da folha do cartão.
      archivedValue: {
        today: (time: string) => `Hoje, ${time}`,
        yesterday: (time: string) => `Ontem, ${time}`,
        on: (date: string) => date,
      },
      // Tocar no cartão abre a folha "Cartão arquivado" (só leitura).
      openHint: 'Abre o cartão arquivado',
      sheet: {
        title: 'Cartão arquivado',
        columnRow: 'Coluna de origem',
        archivedRow: 'Arquivado',
        dueRow: 'Prazo',
        checklistRow: 'Checklist',
        rowA11y: (label: string, value: string) => `${label}: ${value}`,
        unarchive: (column: string) => `Desarquivar em ${column}`,
        delete: 'Apagar',
        loadError: 'Não conseguimos abrir este cartão agora. Tente de novo em instantes.',
      },
      // Segurar o cartão (menu de contexto) e a barra da seleção: cada um volta ao topo da coluna
      // de onde saiu.
      unarchive: 'Desarquivar',
      unarchiveA11y: 'Desarquivar os cartões selecionados',
      // column null = os cartões voltaram para colunas diferentes.
      unarchived: (count: number, column: string | null) => {
        const what = count === 1 ? 'Cartão desarquivado' : `${count} cartões desarquivados`;
        return column ? `${what} em ${column}` : what;
      },
      deleteAllTitle: (count: number) =>
        count === 1 ? 'Apagar o cartão arquivado?' : `Apagar os ${count} cartões arquivados?`,
      columnTitle: 'Cartões arquivados',
      empty: 'Nenhum cartão arquivado por aqui.',
      loadError: 'Não conseguimos abrir os arquivados agora. Tente de novo em instantes.',
    },
    // Folha "Mover cartões" (barra do modo de seleção).
    moveCardsSheet: {
      title: (count: number) =>
        count === 1 ? 'Mover 1 cartão para:' : `Mover ${count} cartões para:`,
      boardLabel: 'Quadro',
      currentBoard: (title: string) => `${title} (atual)`,
      changeBoard: 'Trocar',
      changeBoardA11y: (title: string) => `Quadro ${title}. Toque para trocar de quadro.`,
      columnLabel: 'Coluna',
      submit: 'Mover',
      loadError: 'Não conseguimos carregar os quadros agora. Tente de novo em instantes.',
    },
    addCard: 'Adicionar cartão',
    addColumn: 'Adicionar coluna',
    newColumn: {
      title: 'Uma nova etapa para seus cartões',
      label: 'Nome da coluna',
      placeholder: 'Em revisão',
      submit: 'Criar coluna',
      cardNotice: (title: string) => `O cartão "${title}" vai para a coluna nova.`,
      cardsNotice: (count: number) => `Os ${count} cartões vão para a coluna nova.`,
    },
    addColumnDropHint: 'Solte para criar uma\ncoluna com este cartão',
    addColumnDropHintMany: 'Solte para criar uma\ncoluna com estes cartões',
    addColumnHint: 'Toque para adicionar\numa nova coluna',
    emptyColumn: 'Todo plano começa com uma notinha.',
    // Uma frase por variação do estado vazio da coluna (mesma ordem das ilustrações). Curtas, para
    // caber numa linha na largura da coluna.
    emptyColumnMessages: [
      'Todo plano começa com uma notinha.',
      'Espaço livre para a próxima ideia.',
      'Nada aqui ainda. Bora começar?',
      'Uma coluna novinha em folha!',
      'Silêncio por aqui… por enquanto.',
    ],
    columnOptions: 'Opções da coluna',
    renameColumn: 'Renomear coluna',
    renameColumnHint: 'Toque duas vezes para renomear.',
    columnNameLabel: 'Nome da coluna',
    columnMenu: {
      addCard: 'Adicionar cartão',
      moveForward: 'Mover para frente',
      moveBackward: 'Mover para trás',
      duplicate: 'Duplicar',
      delete: 'Apagar',
    },
    columnCopyTitle: (title: string) => `${title} (cópia)`,
    boardCopyTitle: (title: string) => `${title} (cópia)`,
    boardDuplicated: 'Quadro duplicado',
    boardMoved: (folderTitle: string) => `Quadro movido para "${folderTitle}"`,
    boardOptions: 'Opções do quadro',
    renameBoard: 'Renomear quadro',
    renameBoardHint: 'Toque duas vezes para renomear.',
    boardNameLabel: 'Nome do quadro',
    filter: {
      title: 'Filtrar',
      close: 'Fechar filtros',
      deadline: 'Prazo',
      deadlineOptions: {
        any: 'Todos',
        overdue: 'Atrasados',
        today: 'Hoje',
        upcoming: 'Próximos 7 dias',
        none: 'Sem prazo',
      },
      priority: 'Prioridade',
      labels: 'Etiquetas',
      noLabels: 'Este quadro ainda não tem etiquetas.',
      showCompleted: 'Mostrar concluídos',
      onlyPendingChecklist: 'Checklist pendente',
      clear: 'Limpar',
      apply: (count: number) => (count === 1 ? 'Mostrar 1 cartão' : `Mostrar ${count} cartões`),
      labelA11y: (name: string) => `Etiqueta ${name}`,
      // Linha de filtros do quadro (entre o título e as colunas).
      quick: { today: 'Hoje', overdue: 'Atrasados', high: 'Alta' },
      quickA11y: (label: string) => `Filtrar: ${label}`,
      openFilters: 'Filtros',
      openFiltersA11y: 'Abrir os filtros',
      hideCompleted: 'Sem concluídos',
      pendingChecklist: 'Checklist pendente',
      removeA11y: (label: string) => `Remover o filtro ${label}`,
      clearAllA11y: 'Limpar todos os filtros',
      emptyColumn: 'Nenhum cartão com esses filtros.',
      newCardHidden: 'Cartão criado, mas escondido pelos filtros',
    },
    // "Buscar lembrete" (… do quadro): campo de vidro no lugar do título.
    search: {
      placeholder: 'Buscar lembrete',
      inputA11y: 'Buscar lembrete pelo título ou pela descrição',
      close: 'Fechar a busca',
      emptyColumn: 'Nenhum cartão com essa busca.',
      results: (count: number) =>
        count === 0
          ? 'Nenhum cartão encontrado'
          : count === 1
            ? '1 cartão encontrado'
            : `${count} cartões encontrados`,
    },
    // O grupo do meio age sobre o quadro: os nomes ficam curtos ("Renomear", não "Renomear quadro").
    boardMenu: {
      search: 'Buscar',
      selectCards: 'Selecionar',
      newColumn: 'Nova coluna',
      archived: 'Arquivados',
      rename: 'Renomear',
      duplicate: 'Duplicar',
      moveToFolder: 'Mover',
      delete: 'Apagar',
    },
    dropToReorder: 'Solte para reorganizar',
    columnSummary: (title: string, count: number) =>
      `${title}, ${count === 1 ? '1 cartão' : `${count} cartões`}`,
    subtitleFiltered: (folderTitle: string, visible: number, total: number) =>
      `${folderTitle} / ${visible} de ${total === 1 ? '1 cartão' : `${total} cartões`}`,
    subtitle: (folderTitle: string, count: number) =>
      `${folderTitle} / ${count === 1 ? '1 cartão' : `${count} cartões`}`,
    loadError: 'Não conseguimos abrir este quadro agora. Tente de novo em instantes.',
    loading: 'Carregando o quadro',
    cardMoved: 'Cartão movido',
    columnMoved: 'Coluna movida',
    moveUp: 'Mover para cima',
    moveDown: 'Mover para baixo',
    movedTo: (position: number, total: number) =>
      `Cartão movido para a posição ${position} de ${total}`,
    moveToPreviousColumn: 'Mover para a coluna anterior',
    moveToNextColumn: 'Mover para a próxima coluna',
    moveTo: 'Mover para…',
    movedToColumn: (columnTitle: string, position: number, total: number) =>
      `Movido para ${columnTitle}, posição ${position} de ${total}`,
    // Folha "Mover quadro" (… do quadro).
    moveBoardSheet: {
      title: (boardTitle: string) => `Mover "${boardTitle}" para a pasta:`,
      // Enquanto o nome do quadro carrega.
      loadingTitle: 'Mover o quadro para a pasta:',
      folderLabel: 'Pasta',
      currentFolder: (title: string) => `${title} (atual)`,
      pinDropped: (limit: number) =>
        `Essa pasta já tem ${limit} quadros fixados: o quadro chega lá sem fixar.`,
      submit: 'Mover',
      loadError: 'Não conseguimos abrir as pastas agora. Tente de novo em instantes.',
    },
    moveSheet: {
      title: 'Mover cartão',
      columnLabel: 'Coluna',
      currentColumn: (title: string) => `${title} (atual)`,
      submit: 'Mover',
      loadError: 'Não conseguimos abrir as colunas agora. Tente de novo em instantes.',
    },
    dragHint: 'Segure um cartão ou uma coluna para mudar a ordem.',
    deleteColumnTitle: (title: string) => `Apagar a coluna "${title}"?`,
    // Conta também os arquivados da coluna, que vão embora junto com ela.
    deleteColumnMessage: (active: number, archived: number) => {
      const goes = (count: number) => (count === 1 ? 'vai' : 'vão');
      const archivedOnly =
        archived === 1 ? 'O cartão arquivado dela' : `Os ${archived} cartões arquivados dela`;
      if (active === 0) return `${archivedOnly} também ${goes(archived)} embora.`;
      const activePart = active === 1 ? 'O cartão dela' : `Os ${active} cartões dela`;
      if (archived === 0) return `${activePart} também ${goes(active)} embora.`;
      const archivedPart = archived === 1 ? '1 arquivado' : `${archived} arquivados`;
      return `${activePart} e ${archivedPart} também vão embora.`;
    },
    deleteColumnConfirm: 'Apagar',
    deleteColumnCancel: 'Cancelar',
    columnDeleted: 'Coluna apagada',
  },
  card: {
    priority: {
      low: 'Baixa',
      medium: 'Média',
      high: 'Alta',
    },
    priorityA11y: {
      low: 'Prioridade baixa',
      medium: 'Prioridade média',
      high: 'Prioridade alta',
    },
    labelA11y: (name: string) => `Etiqueta ${name}`,
    deadlineStatus: {
      normal: '',
      soon: 'Em breve',
      overdue: 'Atrasado',
      done: 'Concluído',
    },
    today: (time: string) => `Hoje, ${time}`,
    checklist: (done: number, total: number) => `${done}/${total}`,
    // Leitura completa do cartão (CLAUDE.md, regra 13).
    summaryTitle: (title: string) => `Cartão ${title}`,
    summaryDeadline: (text: string) => `prazo ${text}`,
    summaryChecklist: (done: number, total: number) =>
      `${done} de ${total} ${total === 1 ? 'subtarefa concluída' : 'subtarefas concluídas'}`,
    // Tocar no cartão do quadro.
    openHint: 'Abre o cartão',
    // Folha do detalhe (Figma "Cartão · Proposta para a Marina").
    detail: {
      screenTitle: 'Seu cartão',
      breadcrumb: (folder: string, column: string) => `${folder} / ${column}`,
      titleLabel: 'Título do cartão',
      titlePlaceholder: 'Dê um título ao seu cartão',
      descriptionLabel: 'Descrição',
      descriptionPlaceholder: 'Escreva os detalhes, se quiser.',
      statusLabel: 'Status',
      statusA11y: (column: string) => `Status ${column}. Toque para mudar de coluna.`,
      options: 'Opções do cartão',
      menu: {
        move: 'Mover para…',
        archive: 'Arquivar',
        delete: 'Apagar',
      },
      archived: 'Cartão arquivado',
      loadError: 'Não conseguimos abrir o cartão agora. Tente de novo em instantes.',
      // "+" no fim da linha de etiquetas: abre a folha "Prioridade e etiquetas".
      add: 'Escolher a prioridade e as etiquetas',
      editTagsHint: 'Abre a prioridade e as etiquetas',
      // Bloco do prazo (Figma: "Hoje, 18 mai · 10:00" com o lápis).
      dueValue: (day: string, time: string) => `${day} · ${time}`,
      dueA11y: (day: string, time: string, status: string) =>
        [`Prazo ${day} às ${time}`, status].filter(Boolean).join(', '),
      dueEditHint: 'Abre a data e o horário',
      addDue: 'Adicionar data e horário',
      relativeDays: { yesterday: 'Ontem', today: 'Hoje', tomorrow: 'Amanhã' },
    },
    // Checklist do cartão (Figma: "Um passo de cada vez", com "2 de 3" e a barra).
    steps: {
      title: 'Um passo de cada vez',
      progress: (done: number, total: number) => `${done} de ${total}`,
      progressA11y: (done: number, total: number) =>
        `${done} de ${total} ${total === 1 ? 'passo concluído' : 'passos concluídos'}`,
      itemLabel: (text: string) => `Passo ${text}`,
      itemTextLabel: 'Texto do passo',
      // Apagar o texto e sair do campo apaga o passo (como no app Lembretes).
      itemHint: 'Apague o texto para remover o passo.',
      deleteItem: 'Apagar passo',
      addPlaceholder: 'Adicionar um passo',
      addLabel: 'Novo passo',
      empty: 'Divida a tarefa em passos pequenos, se quiser.',
    },
    // Fotos anexadas (Figma: "Anexos" com "+ Adicionar").
    photos: {
      title: 'Anexos',
      add: 'Adicionar',
      addA11y: 'Adicionar foto',
      empty: 'Nenhuma foto ainda. Que tal anexar uma?',
      // Menu do "+ Adicionar" (folha de ações do iOS).
      takePhoto: 'Tirar foto',
      chooseFromLibrary: 'Escolher da galeria',
      cancel: 'Cancelar',
      itemTitle: (date: string) => `Foto de ${date}`,
      itemDetail: (size: string) => `Foto · ${size}`,
      itemA11y: (date: string) => `Foto de ${date}. Toque para ver.`,
      options: 'Opções da foto',
      // Capa: a foto que aparece no post-it do quadro (uma por cartão).
      setCover: 'Usar como capa',
      removeCover: 'Tirar da capa',
      coverBadge: 'Capa',
      coverA11y: 'Foto de capa',
      view: 'Ver foto',
      delete: 'Apagar',
      deleteTitle: 'Apagar a foto?',
      deleteMessage: 'Ela sai deste cartão.',
      deleteConfirm: 'Apagar',
      deleted: 'Foto apagada',
      added: (count: number) => (count === 1 ? 'Foto anexada' : `${count} fotos anexadas`),
      saveError: 'Não conseguimos salvar a foto agora. Tente de novo, por favor.',
      // Câmera negada antes: o iOS não pergunta de novo, só nos Ajustes.
      cameraDeniedTitle: 'Câmera desligada para o Pinny',
      cameraDeniedMessage:
        'Para tirar fotos, libere a câmera em Ajustes → Pinny → Câmera. Você ainda pode escolher fotos da galeria.',
      openSettings: 'Abrir Ajustes',
      notNow: 'Agora não',
      viewerTitle: 'Foto',
      viewerA11y: (date: string) => `Foto anexada em ${date}`,
    },
    // Explicação antes do pedido de permissão da câmera (CLAUDE.md, seção 12, regra 6).
    cameraPermission: {
      title: 'Usar a câmera',
      message: 'Para tirar fotos para os seus cartões. Elas ficam só no seu celular.',
      continue: 'Continuar',
      notNow: 'Agora não',
    },
    // Folha "Data e horário" do cartão.
    dueDate: {
      title: 'Data e horário',
      dateLabel: 'Dia do prazo',
      timeLabel: 'Horário',
      save: 'Salvar',
      remove: 'Remover prazo',
      loadError: 'Não conseguimos abrir o prazo agora. Tente de novo em instantes.',
      // Fechar a folha puxando com uma data nova ainda não salva.
      discardTitle: 'Descartar alterações?',
      discardMessage: 'A data escolhida ainda não foi salva.',
      discardConfirm: 'Descartar',
      discardCancel: 'Continuar editando',
    },
    // Folha "Etiquetas" do cartão.
    labels: {
      title: 'Prioridade e etiquetas',
      priorityLabel: 'Prioridade',
      noPriority: 'Nenhuma',
      noPriorityA11y: 'Sem prioridade',
      labelsLabel: 'Etiquetas',
      empty: 'Este quadro ainda não tem etiquetas. Que tal criar a primeira?',
      newLabel: 'Nova etiqueta',
      nameLabel: 'Nome da etiqueta',
      namePlaceholder: 'Ex.: Estudos',
      colorLabel: 'Cor',
      colorA11y: {
        lavender: 'Lavanda',
        mint: 'Menta',
        peach: 'Pêssego',
        babyBlue: 'Azul-bebê',
        butter: 'Amarelo-manteiga',
      },
      create: 'Criar etiqueta',
      loadError: 'Não conseguimos abrir as etiquetas agora. Tente de novo em instantes.',
    },
  },
  calendar: {
    title: 'Agenda',
  },
  voice: {},
  automations: {},
  settings: {
    // Ferramentas de desenvolvimento (só em __DEV__).
    stressHeavy: 'Criar quadro superlotado (10 × 40)',
    stressExtreme: 'Criar quadro superlotado extremo (20 × 100)',
    stressCreating: 'Criando o quadro superlotado…',
    stressCreated: (cards: number, seconds: string) =>
      `Quadro superlotado criado com ${cards} cartões em ${seconds} s, na pasta "Testes de performance".`,
    stressError: 'Não deu para criar o quadro superlotado. Veja o terminal do Metro.',
    largeFolder: (boards: number) => `Criar pasta grande (${boards} quadros)`,
    largeFolderCreated: (boards: number) => `Pasta com ${boards} quadros criada. Veja na Início.`,
    largeFolderError: 'Não deu para criar a pasta grande. Veja o terminal do Metro.',
    title: 'Ajustes',
    componentGallery: 'Galeria de componentes (dev)',
  },
} as const;

export type Strings = typeof ptBR;
