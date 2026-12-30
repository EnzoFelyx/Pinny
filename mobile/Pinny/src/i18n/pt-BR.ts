// Textos da interface. O nome do app também está no app.json (único outro lugar).
// Na UI usamos "cartão"; no código, "card".
export const ptBR = {
  appName: 'Pinny',
  common: {
    undo: 'Desfazer',
    back: 'Voltar',
    close: 'Fechar',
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
    greeting: (name: string | null) => (name ? `Bem-vindo, ${name}!` : 'Bem-vindo!'),
    createFolderA11y: 'Criar pasta',
    sectionTitle: 'Minhas pastas',
    loading: 'Carregando suas pastas',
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
    customizeFolderTitle: 'Personalizar pasta',
    colorLabel: 'Cor',
    iconLabel: 'Ícone',
    iconA11y: {
      folder: 'Pasta',
      briefcase: 'Maleta',
      heart: 'Coração',
      lightbulb: 'Lâmpada',
      book: 'Livro',
      plane: 'Avião',
      house: 'Casa',
      star: 'Estrela',
    },
  },
  search: {
    title: 'Buscar',
    placeholder: 'Pastas e quadros',
    hint: 'Digite o nome de uma pasta ou de um quadro para encontrá-lo.',
    loading: 'Procurando',
  },
  templates: {
    title: 'Modelos',
    subtitle: 'Um bom começo para suas ideias.',
    tabs: { ready: 'Prontos', saved: 'Meus modelos' },
    tabsA11y: 'Tipo de modelo',
    readySection: 'Modelos prontos',
    savedSection: 'Seus modelos',
    loading: 'Carregando seus modelos',
    savedEmptyTitle: 'Seus modelos ficam aqui',
    savedEmptyMessage: 'Abra um quadro, toque no "…" e escolha "Salvar como modelo".',
    // Resumo de um modelo salvo ("3 colunas · 12 cartões · 2 etiquetas").
    savedSummary: (columns: number, cards: number, labels: number) =>
      [
        columns === 1 ? '1 coluna' : `${columns} colunas`,
        cards === 0 ? null : cards === 1 ? '1 cartão' : `${cards} cartões`,
        labels === 0 ? null : labels === 1 ? '1 etiqueta' : `${labels} etiquetas`,
      ]
        .filter(Boolean)
        .join(' · '),
    savedHeadline: 'Seu modelo',
    openTemplateA11y: (title: string) => `Ver o modelo ${title}`,
    templateOptionsA11y: (title: string) => `Opções do modelo ${title}`,
    // Prévia do modelo.
    preview: {
      subtitle: 'Prévia do modelo',
      howItComes: 'Como o quadro vem',
      labels: 'Etiquetas',
      use: 'Usar este modelo',
      columnA11y: (title: string, cards: readonly string[], hidden: number) =>
        cards.length === 0
          ? `Coluna ${title}, vazia`
          : `Coluna ${title}: ${cards.join(', ')}${hidden > 0 ? ` e mais ${hidden}` : ''}`,
      // Coluna da prévia com mais cartões do que cabem nela.
      moreCards: (count: number) => `+${count} ${count === 1 ? 'cartão' : 'cartões'}`,
      notFound: 'Este modelo não existe mais.',
    },
    // Folha "Novo quadro a partir de X".
    newBoard: {
      title: (templateTitle: string) => `Novo quadro a partir de ${templateTitle}`,
      label: 'Nome do quadro',
      folder: 'Pasta',
      noFolder: 'Crie uma pasta na Início para guardar o quadro.',
      submit: 'Criar quadro',
    },
    // Folha "Salvar como modelo" (no "…" do quadro).
    saveFromBoard: {
      title: 'Salvar como modelo',
      label: 'Nome do modelo',
      description: 'Salve este quadro (colunas, etiquetas e cartões) para usar de novo.',
      includeCards: 'Incluir os cartões',
      // Sem os prazos (ficariam vencidos), as fotos e os arquivados; os passos vêm desmarcados.
      includeCardsHint: (count: number) =>
        `${count === 1 ? '1 cartão' : `${count} cartões`}, sem prazos nem fotos`,
      submit: 'Salvar modelo',
      saved: 'Modelo salvo em Meus modelos',
      nameTaken: 'Já existe um modelo com esse nome. Que tal outro?',
    },
    rename: {
      title: 'Renomear modelo',
      submit: 'Salvar',
    },
    menu: { rename: 'Renomear', delete: 'Apagar' },
    deleteTitle: (title: string) => `Apagar o modelo "${title}"?`,
    deleteMessage: 'Os quadros criados com ele continuam como estão.',
    deleteConfirm: 'Apagar',
    deleteCancel: 'Cancelar',
    deleted: 'Modelo apagado',
    // Modelos prontos: textos e o quadro que cada um cria (colunas e cartões de exemplo).
    ready: {
      estudos: {
        title: 'Estudos',
        description: 'Aulas, revisão e provas',
        headline: 'Tudo pronto para estudar',
        details: 'Acompanhe as matérias, as revisões e as provas sem perder nada.',
        columns: [
          { title: 'Para estudar', cards: ['Ler o capítulo 3', 'Fazer os exercícios'] },
          { title: 'Revisando', cards: ['Resumo da última aula'] },
          { title: 'Pronto para a prova', cards: [] },
        ],
      },
      semana: {
        title: 'Tarefas da semana',
        description: 'Organize os próximos dias',
        headline: 'Uma semana mais leve',
        details: 'Separe o que é para hoje, o que fica para a semana e o que já foi feito.',
        columns: [
          { title: 'Hoje', cards: ['Responder os e-mails'] },
          { title: 'Esta semana', cards: ['Ir ao mercado', 'Marcar a consulta'] },
          { title: 'Feito', cards: [] },
        ],
      },
      projeto: {
        title: 'Projeto pessoal',
        description: 'Da ideia à primeira entrega',
        headline: 'Sua ideia ganhando forma',
        details: 'Anote as ideias, acompanhe o que está andando e comemore cada entrega.',
        columns: [
          { title: 'Ideias', cards: ['Juntar referências'] },
          { title: 'Em andamento', cards: ['Rascunhar a primeira versão'] },
          { title: 'Entregue', cards: [] },
        ],
      },
      viagem: {
        title: 'Viagem',
        description: 'Do roteiro às malas',
        headline: 'Tudo pronto para partir',
        details: 'Planeje o que fazer antes, durante e depois da viagem.',
        columns: [
          { title: 'Antes', cards: ['Reservar hotel', 'Fazer as malas'] },
          { title: 'Durante', cards: ['Ver roteiro', 'Guardar fotos'] },
          { title: 'Depois', cards: ['Rever gastos'] },
        ],
      },
    },
  },
  // Lembretes (notificações locais) e o pedido de permissão.
  reminders: {
    // Linha embaixo do prazo no detalhe do cartão.
    atTime: (time: string) => `Lembrete às ${time}`,
    onTime: 'Lembrete na hora',
    dayBefore: (time: string) => `Lembrete 1 dia antes, às ${time}`,
    // Texto da notificação: "Hoje às 10:00 · Estúdio criativo".
    body: (when: string, boardTitle: string) => `${when} · ${boardTitle}`,
    today: (time: string) => `Hoje às ${time}`,
    tomorrow: (time: string) => `Amanhã às ${time}`,
    on: (date: string, time: string) => `${date} às ${time}`,
    permission: {
      title: 'Ative as notificações',
      message: 'Permita notificações para receber os lembretes dos seus cartões.',
      continue: 'Continuar',
      notNow: 'Agora não',
    },
  },
  // Live Activity na tela bloqueada (etapa 13): cartão com prazo próximo.
  liveActivity: {
    // Antes do contador nativo do iOS: "Faltam 19 min".
    remaining: 'Faltam',
    overdue: 'Atrasado',
    // "2 de 3" (checklist, à direita do prazo).
    checklist: (done: number, total: number) => `${done} de ${total}`,
    today: (time: string) => `Hoje, ${time}`,
    tomorrow: (time: string) => `Amanhã, ${time}`,
    on: (date: string, time: string) => `${date}, ${time}`,
    // "Hoje, 10:00 · Em andamento" (prazo e coluna).
    subtitle: (when: string, columnTitle: string) => `${when} · ${columnTitle}`,
  },
  // Criar o cartão falando (etapa 10, Figma "Voz · Agendamento com IA").
  voice: {
    title: 'Você fala. Acontece.',
    // Bloco do microfone na folha "Novo cartão".
    inviteTitle: 'Pode falar, eu anoto',
    inviteMessage: 'Toque no microfone para criar o cartão falando.',
    inviteA11y: 'Criar o cartão falando',
    tapToSpeak: 'Toque no microfone e fale o seu cartão',
    listening: 'Ouvindo…',
    thinking: 'Montando o seu cartão…',
    done: (elapsed: string) => `Tudo anotado · ${elapsed}`,
    micStart: 'Começar a falar',
    micStop: 'Parar e montar o cartão',
    micThinking: 'Montando o seu cartão',
    micAgain: 'Falar de novo',
    micOffHint: 'Já ouvi você. O microfone está desligado.',
    speakAgainHint: 'O microfone está desligado. Toque nele para falar de novo.',
    youSaid: 'Você disse',
    quoted: (spoken: string) => `“${spoken}”`,
    previewTitle: 'Seu cartão ficou assim',
    footnote: 'O Pinny preenche. Você dá a palavra final.',
    edit: 'Editar',
    confirm: 'Confirmar',
    noSpeech: 'Não ouvi nada. Toque no microfone para tentar de novo.',
    interrupted: 'A escuta foi interrompida. Toque no microfone para tentar de novo.',
    error: 'Não deu para ouvir agora. Tente de novo ou escreva o cartão.',
    unavailableTitle: 'A voz não está pronta neste iPhone',
    unavailableMessage:
      'Para falar o cartão, ative o Ditado em Ajustes › Geral › Teclado, com o português (Brasil). Enquanto isso, dá para escrever.',
    deniedTitle: 'Microfone desligado para o Pinny',
    deniedMessage: 'Para falar o cartão, libere o microfone nos Ajustes do iPhone.',
    openSettings: 'Abrir Ajustes',
    writeInstead: 'Escrever o cartão',
    permission: {
      title: 'Fale o seu cartão',
      message:
        'Para ouvir o que você fala e preencher o cartão. A fala vira texto no próprio iPhone, e o áudio não é gravado.',
      continue: 'Continuar',
      notNow: 'Agora não',
    },
  },
  // Sincronização com o calendário do iPhone (etapa 9.3).
  calendarSync: {
    // Linha no pé da Agenda.
    toggle: 'Sincronizar com a agenda do celular',
    toggleHint: 'Os prazos dos cartões aparecem no calendário "Pinny" do iPhone.',
    // Nota de cada evento: "Estúdio criativo · Em andamento" (e "Concluído", se for o caso).
    eventNotes: (boardTitle: string, columnTitle: string, isDone: boolean) =>
      `${boardTitle} · ${columnTitle}${isDone ? ' · Concluído' : ''}`,
    // Linha "Mostrar eventos do celular" (pé da Agenda) e a folha dos calendários.
    events: {
      toggle: 'Mostrar eventos do celular',
      toggleHint: 'Os eventos dos calendários escolhidos aparecem na Agenda, só para ver.',
      calendars: 'Calendários',
      calendarsValue: (chosen: number, total: number) => `${chosen} de ${total}`,
      calendarsA11y: (chosen: number, total: number) =>
        `Escolher os calendários, ${chosen} de ${total} na Agenda`,
      sheetTitle: 'Calendários na Agenda',
      sheetHint: 'Os eventos ficam no iPhone: o Pinny só mostra, sem guardar nem enviar.',
      empty: 'Nenhum calendário encontrado no iPhone.',
      done: 'Pronto',
    },
    permission: {
      title: 'Seu calendário no Pinny',
      message:
        'O Pinny cria um calendário "Pinny" com os prazos dos cartões e mostra na Agenda os eventos dos calendários que você escolher. O Pinny não envia nada para fora; o iCloud pode sincronizar o calendário "Pinny" como faz com os seus outros.',
      continue: 'Continuar',
      notNow: 'Agora não',
    },
    denied: {
      title: 'Calendário desligado para o Pinny',
      message: 'Para sincronizar os prazos, permita o acesso ao calendário nos Ajustes do iPhone.',
      openSettings: 'Abrir Ajustes',
      cancel: 'Agora não',
    },
    turnOff: {
      title: 'Parar de sincronizar?',
      message: 'Quer apagar o calendário "Pinny" e os eventos que o app criou no seu celular?',
      remove: 'Apagar o calendário',
      keep: 'Manter os eventos',
      cancel: 'Cancelar',
    },
    errorText:
      'Não conseguimos atualizar o calendário do iPhone agora. Tente de novo em instantes.',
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
      deleteTemplate: 'Apagar Modelo',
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
      automations: 'Automações',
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
    },
    // Aviso do cartão criado que não aparece no quadro, pelo que o esconde.
    newCardHidden: {
      filter: 'Cartão criado, mas escondido pelos filtros',
      search: 'Cartão criado, mas escondido pela busca',
      filterAndSearch: 'Cartão criado, mas escondido pelos filtros e pela busca',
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
      saveAsTemplate: 'Salvar como modelo',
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
    // Folha "Novo cartão" (etapa 10).
    newCard: {
      title: 'Um novo cartão',
      label: 'Título do cartão',
      placeholder: 'Estudar para a prova',
      submit: 'Criar cartão',
      dueDateLabel: 'Data e horário',
      dueDateHint: 'Com lembrete 15 min antes',
      dueDateA11y: 'Prazo do cartão',
      descriptionLabel: 'Descrição',
    },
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
      // Linha "Lembrete" embaixo do horário (menu nativo com as opções).
      reminderLabel: 'Lembrete',
      reminderOptions: {
        none: 'Nenhum',
        '0': 'Na hora',
        '15': '15 min antes',
        '60': '1 hora antes',
        '1440': '1 dia antes',
      },
      notificationsOff: 'As notificações do Pinny estão desligadas no iPhone.',
      openSettings: 'Abrir Ajustes',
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
    subtitle: 'Prazos dos seus cartões.',
    today: 'Hoje',
    todayA11y: 'Voltar para hoje',
    modes: { month: 'Mês', week: 'Semana' },
    modesA11y: 'Visão da agenda',
    previous: { month: 'Mês anterior', week: 'Semana anterior' },
    next: { month: 'Próximo mês', week: 'Próxima semana' },
    // Cabeçalho da grade (a semana começa no domingo).
    weekdayInitials: ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'],
    // "18 – 24 de maio" ou, entre dois meses, "29 de jun – 5 de jul".
    weekRange: (start: string, end: string) => `${start} – ${end}`,
    // Mais cartões no mesmo dia da grade do mês.
    more: (count: number) => `+${count}`,
    // Leitura de um dia: "Segunda, 18 de maio, hoje, 2 cartões, 1 evento".
    dayA11y: (day: string, isToday: boolean, cards: number, events: number) =>
      [
        day,
        isToday ? 'hoje' : null,
        cards === 0 ? 'sem cartões' : cards === 1 ? '1 cartão' : `${cards} cartões`,
        events === 0 ? null : events === 1 ? '1 evento' : `${events} eventos`,
      ]
        .filter(Boolean)
        .join(', '),
    // Contagem da lista do dia: "2 cartões · 1 evento".
    dayCount: (cards: number, events: number) =>
      [
        cards === 0 ? null : cards === 1 ? '1 cartão' : `${cards} cartões`,
        events === 0 ? null : events === 1 ? '1 evento' : `${events} eventos`,
      ]
        .filter(Boolean)
        .join(' · '),
    // Eventos do iPhone na Agenda (só para ver).
    allDay: 'Dia todo',
    eventA11y: (title: string, when: string, calendar: string) =>
      [`Evento ${title}`, when, calendar ? `calendário ${calendar}` : null]
        .filter(Boolean)
        .join(', '),
    openEventHint: 'Abre o evento do calendário do iPhone',
    // Título da lista do dia: "Hoje, segunda · 18 de maio" ou "Quarta · 20 de maio".
    dayTitle: (relative: string | null, weekday: string, date: string) =>
      relative ? `${relative}, ${weekday} · ${date}` : `${weekday} · ${date}`,
    relativeDays: { yesterday: 'Ontem', today: 'Hoje', tomorrow: 'Amanhã' },
    // Linha de um cartão na lista do dia e a leitura completa dele.
    cardA11y: (parts: readonly string[]) => parts.filter(Boolean).join(', '),
    cardTime: (time: string) => `às ${time}`,
    openCardHint: 'Abre o cartão',
    loading: 'Carregando a agenda',
    emptyDayTitle: 'Um dia livre por aqui',
    emptyDayMessage: 'Nenhum cartão com prazo para este dia.',
    emptyMonthTitle: 'Nada marcado neste mês',
    emptyMonthMessage: 'Quando um cartão tiver prazo, ele aparece aqui.',
  },
  automations: {
    title: 'Automações',
    subtitle: (boardTitle: string, columnTitle: string) => `${boardTitle} · ${columnTitle}`,
    loadError: 'Não deu para abrir as automações. Tente de novo.',
    doneColumn: 'Coluna de concluídos',
    doneColumnHint: 'Os cartões que entram aqui contam como concluídos.',
    rulesTitle: 'Regras da coluna',
    checklistRule: 'Marcar checklist',
    checklistRuleHint: (columnTitle: string) => `Ao mover um cartão para ${columnTitle}.`,
    archiveRule: 'Arquivar concluídos',
    archiveRuleOn: (days: number) => (days === 1 ? 'Após 1 dia' : `Após ${days} dias`),
    archiveRuleOff: 'Desligada',
    archiveRuleHint: 'Escolhe depois de quantos dias.',
    archiveNote: 'Nada é apagado. Encontre os cartões em Arquivados.',
    emptyTitle: 'Nenhuma regra por aqui',
    emptyMessage: 'Ligue "Coluna de concluídos" para usar as regras desta coluna.',
    days: {
      title: 'Arquivar concluídos após',
      description: (min: number, max: number) => `Escolha um intervalo de ${min} a ${max} dias.`,
      option: (days: number) => (days === 1 ? '1 dia' : `${days} dias`),
      pickerLabel: 'Dias até arquivar',
      submit: 'Salvar regra',
    },
  },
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
    subtitle: 'Preferências e dados.',
    componentGallery: 'Galeria de componentes (dev)',
    // Linhas da tela Ajustes.
    rows: {
      notifications: 'Notificações',
      about: 'Sobre o Pinny',
      privacy: 'Privacidade',
      terms: 'Termos',
      licenses: 'Licenças',
      export: 'Exportar dados',
      erase: 'Apagar todos os meus dados',
    },
    shake: {
      label: 'Desfazer ao chacoalhar',
      hint: 'Chacoalhe o celular para desfazer ou refazer a última ação.',
    },
    notifications: {
      title: 'Notificações',
      subtitle: 'Escolha quais avisos quer receber.',
      reminders: 'Lembretes de cartões',
      remindersHint: 'Avisos no horário escolhido no cartão.',
      helpTitle: 'Não está recebendo avisos?',
      helpMessage: 'Confira se as notificações do Pinny estão permitidas nos Ajustes do iPhone.',
      openSettings: 'Abrir Ajustes',
      errorText: 'Não deu para salvar a escolha agora. Tente de novo, por favor.',
    },
    about: {
      title: 'Sobre o Pinny',
      panelTitle: 'Organize do seu jeito',
      panelMessage:
        'O Pinny é um kanban de post-its digitais para reunir ideias, tarefas e planos.',
      developer: 'Desenvolvedor',
      contact: 'Contato',
      version: 'Versão',
      licensesHint: 'Créditos e componentes de terceiros',
    },
    privacy: {
      title: 'Privacidade',
      subtitle: 'Informações sobre o uso de dados.',
      heading: 'Política de privacidade',
      sections: [
        {
          title: 'Seus dados ficam com você',
          body: 'O Pinny não tem conta, login nem servidor. Suas pastas, quadros, cartões, etiquetas, fotos e o nome ou apelido da saudação ficam guardados só no seu aparelho. O Pinny não envia esses dados para nenhum servidor, não usa anúncios e não rastreia o que você faz.',
        },
        {
          title: 'Nome ou apelido',
          body: 'Na primeira vez que você abre o Pinny, ele pergunta como pode te chamar, só para dar oi na Início. Esse nome fica no aparelho e some junto com os outros dados em "Apagar todos os meus dados".',
        },
        {
          title: 'Permissões, só quando precisar',
          body: 'O Pinny só pede cada permissão na hora em que você usa a função, e continua funcionando se você negar. Câmera: para tirar uma foto de um cartão (as fotos da galeria são escolhidas por você, sem permissão). Microfone e reconhecimento de fala: para criar um cartão falando; a fala vira texto no próprio iPhone e o áudio não é gravado. Calendário: para criar o calendário "Pinny" com os prazos e, se você ligar, mostrar na Agenda eventos dos calendários que escolher; esses eventos não são guardados. Notificações: para os lembretes dos cartões, que são locais, sem servidor. Movimento: só para perceber quando você chacoalha para desfazer.',
        },
        {
          title: 'Fotos',
          body: 'As fotos anexadas ficam na pasta do app, sem a localização que a câmera grava, e não saem do aparelho.',
        },
        {
          title: 'Voz e inteligência do iPhone',
          body: 'Para montar o cartão que você falou, o Pinny usa a inteligência da Apple que roda no próprio iPhone. A frase e os nomes das colunas do quadro não vão para a internet e nada fica guardado.',
        },
        {
          title: 'Calendário e iCloud',
          body: 'O calendário "Pinny" é criado na mesma conta do seu calendário padrão. Se essa conta for o iCloud, a própria Apple pode sincronizá-lo entre os seus aparelhos, como faz com qualquer calendário seu.',
        },
        {
          title: 'Seus direitos',
          body: 'Você pode exportar uma cópia dos seus dados e apagar tudo quando quiser, aqui em Ajustes. Apagar aqui remove tudo o que o Pinny guarda no seu aparelho; arquivos que você exportou e cópias de segurança do iPhone não são tocados. A LGPD também garante que você pode pedir informações sobre os seus dados.',
        },
        {
          title: 'Crianças',
          body: 'O Pinny é para o público geral e não é um app infantil.',
        },
        {
          title: 'Mudanças e contato',
          body: 'Se esta política mudar, o texto novo aparece aqui no app. Dúvidas ou pedidos sobre os seus dados: ',
          contact: true,
        },
      ],
    },
    terms: {
      title: 'Termos',
      subtitle: 'Condições de uso do Pinny.',
      heading: 'Termos de uso',
      sections: [
        {
          title: 'Combinado simples',
          body: 'Ao usar o Pinny, você concorda com estes termos. O Pinny é um app de organização pessoal em quadros de post-its, para uso gratuito e individual.',
        },
        {
          title: 'O que você cria é seu',
          body: 'Os quadros, cartões e fotos que você cria são seus e ficam só no seu aparelho. Como não há conta nem nuvem do Pinny, se você perder o aparelho ou apagar o app sem exportar os dados, eles não podem ser recuperados. Use "Exportar dados" para guardar uma cópia.',
        },
        {
          title: 'A voz pode errar',
          body: 'Ao criar um cartão falando, a transcrição e a inteligência do iPhone podem interpretar a fala errado. Sempre confira o cartão antes de confirmar.',
        },
        {
          title: 'Lembretes e calendário',
          body: 'Os lembretes dependem das notificações do iPhone e podem falhar, por exemplo com o modo Foco ou sem permissão. Não use o Pinny como único aviso de algo importante, como remédios ou compromissos críticos.',
        },
        {
          title: 'Responsabilidade',
          body: 'O Pinny é oferecido como está, sem garantia de funcionamento sem falhas. O desenvolvedor não se responsabiliza por perdas causadas por falhas, por uso indevido ou pela perda dos dados do aparelho.',
        },
        {
          title: 'Mudanças e contato',
          body: 'Estes termos podem mudar; a versão atual fica sempre aqui no app. Dúvidas: ',
          contact: true,
        },
      ],
    },
    licenses: {
      title: 'Licenças',
      subtitle: 'Créditos e licenças de terceiros.',
      heading: 'Créditos e licenças',
      intro:
        'O Pinny foi feito com bibliotecas de código aberto. Obrigado a quem as criou e mantém.',
    },
    export: {
      title: 'Exportar dados',
      panelTitle: 'Uma cópia para você',
      panelMessage:
        'Exporte seus quadros, pastas e cartões num arquivo JSON. As fotos não vão no arquivo e continuam no aparelho.',
      action: 'Exportar dados',
      exporting: 'Preparando…',
      errorText: 'Não deu para exportar agora. Tente de novo, por favor.',
    },
    erase: {
      title: 'Apagar todos os meus dados?',
      message:
        'Você vai apagar suas pastas, quadros, cartões, fotos, seu nome, as preferências, os lembretes e o calendário "Pinny" do iPhone. Essa ação não pode ser desfeita.',
      confirm: 'Apagar todos os meus dados',
      cancel: 'Cancelar',
      errorText: 'Não deu para apagar seus dados agora. Tente de novo, por favor.',
      calendarWarning:
        'Não deu para apagar o calendário "Pinny" do iPhone. Você pode apagá-lo no app Calendário.',
      leftoverWarning:
        'Seus dados foram apagados, mas alguns lembretes ou fotos podem ter sobrado no aparelho.',
      doneTitle: 'Seus dados foram apagados',
      doneMessage: 'Você pode começar de novo quando quiser.',
      goHome: 'Voltar ao Início',
    },
    firstAccess: {
      title: 'Como posso te chamar?',
      message: 'O Pinny usa esse nome para te dar oi. Ele fica só no seu aparelho.',
      field: 'Nome ou apelido',
      submit: 'Continuar',
    },
  },
} as const;

export type Strings = typeof ptBR;
