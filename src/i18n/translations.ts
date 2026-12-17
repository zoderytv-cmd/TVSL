import type { MediaCategory, RadioGenre } from '../types/tv';

export type Language = 'pt' | 'en';

export interface Translations {
  tabs: {
    cinema: string;
    livetv: string;
    streaming: string;
    games: string;
    radio: string;
    store: string;
    primfeed: string;
    youtube: string;
    google: string;
    adult: string;
  };
  header: {
    searchPlaceholder: string;
    clearSearch: string;
    googleBtn: string;
    adminBtn: string;
    languageLabel: string;
    menuBtn: string;
    menuTitle: string;
    menuSubtitle: string;
    closeMenu: string;
    uiSoundsOn: string;
    uiSoundsOff: string;
    homeSmartTvBtn: string;
    syncedRoomLabel: string;
  };
  cinema: {
    title: string;
    subtitle: string;
    manageBtn: string;
    filters: {
      all: string;
      movies: string;
      series: string;
      anime: string;
    };
    expandPlayer: string;
    showCatalog: string;
    sampleBadge: string;
    sampleFallbackDesc: string;
    pasteRealDriveBtn: string;
    emptyTitle: string;
    emptyBtn: string;
    catalogTitle: string;
    clickToWatch: string;
    noResults: string;
    watchingNow: string;
    watch: string;
    playNow: string;
    backToCover: string;
    folderBadge: string;
    openDriveFolder: string;
    folderHint: string;
    season: string;
    episode: string;
    prevEpisode: string;
    nextEpisode: string;
    nextEpisodeBtn: string;
    episodeSeqLabel: string;
    autoNextOff: string;
    autoNext22: string;
    autoNext45: string;
    autoCountdown: string;
    epShort: string;
    epsShort: string;
    seasonsAndEpisodes: string;
    backToCatalog: string;
    chooseSeason: string;
    chooseEpisode: string;
    seasonSingular: string;
    seasonsPlural: string;
    episodesOfSeason: string;
    noEpisodesInSeason: string;
    addEpisodeShortcut: string;
    categories: Record<MediaCategory, string>;
  };
  livetv: {
    title: string;
    subtitle: string;
    homeHint: string;
    watchNow: string;
    freeTag: string;
    platforms: Record<string, { categoryLabel: string; subtitle: string }>;
  };
  streaming: {
    title: string;
    subtitle: string;
    homeHint: string;
    openService: string;
    loginTag: string;
    noResults: string;
    platforms: Record<string, { categoryLabel: string; subtitle: string }>;
  };
  games: {
    title: string;
    subtitle: string;
    badge: string;
    playNow: string;
    backToGames: string;
    reloadGame: string;
    fullscreen: string;
    exitFullscreen: string;
    directPlayerTag: string;
    controlsTip: string;
    comingSoonLabel: string;
    comingSoonTitle: string;
    comingSoonDesc: string;
    noResults: string;
    items: Record<string, { platform: string; genre: string; description: string }>;
  };
  radio: {
    title: string;
    subtitle: string;
    addBtn: string;
    closeFormBtn: string;
    nameLabel: string;
    namePlaceholder: string;
    genreLabel: string;
    urlLabel: string;
    urlPlaceholder: string;
    saveBtn: string;
    allGenres: string;
    errNoName: string;
    errBadUrl: string;
    playingNow: string;
    clickToTune: string;
    customCountry: string;
    removeAria: string;
    genres: Record<RadioGenre, string>;
    defaultTitle: string;
    selectStation: string;
    prevStation: string;
    nextStation: string;
    playRadio: string;
    pauseRadio: string;
    muteRadio: string;
    unmuteRadio: string;
    streamLoadError: (name: string) => string;
  };
  store: {
    title: string;
    subtitle: string;
    homeHint: string;
    featuredBadge: string;
    marketplaceTitle: string;
    marketplaceDesc: string;
    openMarketplaceBtn: string;
    openLinkBtn: string;
    allCategories: string;
    awaitingTitle: string;
    awaitingDesc: string;
    slotLabel: string;
    slotTitle: string;
    slotDesc: string;
    noResults: string;
  };
  primfeed: {
    title: string;
    subtitle: string;
    homeHint: string;
    badge: string;
    headline: string;
    description: string;
    openNowBtn: string;
    accessOnTv: string;
    shortcuts: {
      feedTitle: string;
      feedDesc: string;
      exploreTitle: string;
      exploreDesc: string;
      photosTitle: string;
      photosDesc: string;
    };
  };
  youtube: {
    title: string;
    subtitle: string;
    openSiteBtn: string;
    expandBtn: string;
    restoreBtn: string;
    inputPlaceholder: string;
    playBtn: string;
    featuredTitles: Record<string, string>;
  };
  google: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    searchBtn: string;
    hint: string;
    shortcutsTitle: string;
    shortcuts: {
      imagesTitle: string;
      imagesDesc: string;
      newsTitle: string;
      newsDesc: string;
      translateTitle: string;
      translateDesc: string;
      slTitle: string;
      slDesc: string;
    };
  };
  adult: {
    gateTitle: string;
    gateDesc: string;
    enterBtn: string;
    title: string;
    subtitle: string;
    hideBtn: string;
    openPortal: string;
    fullscreenTag: string;
    categoryLabel: string;
    sites: Record<string, string>;
  };
  externalModal: {
    openingLabel: string;
    cancelAria: string;
    homeNotice: string;
    redirectingIn: string;
    toLabel: string;
    cancelBtn: string;
    openNowBtn: string;
  };
  admin: {
    title: string;
    subtitle: string;
    closeAria: string;
    loginTitle: string;
    loginHint: string;
    pinPlaceholder: string;
    wrongPin: string;
    enterBtn: string;
    tabAdd: string;
    tabEditing: string;
    tabCatalog: string;
    tabJson: string;
    tabSecurity: string;
    titleLabel: string;
    titlePlaceholder: string;
    categoryLabel: string;
    yearLabel: string;
    seasonLabel: string;
    episodeLabel: string;
    episodeTitleLabel: string;
    episodeTitlePlaceholder: string;
    driveUrlLabel: string;
    driveConvertedPrefix: string;
    driveInvalidHint: string;
    coverUrlLabel: string;
    synopsisLabel: string;
    synopsisPlaceholder: string;
    cancelEditBtn: string;
    saveChangesBtn: string;
    addCatalogBtn: string;
    errNoTitle: string;
    errInvalidDrive: string;
    okUpdated: string;
    okAdded: string;
    listSubtitle: string;
    restoreDefaultsBtn: string;
    editBtn: string;
    deleteBtn: string;
    exportTitle: string;
    exportDesc: string;
    downloadJsonBtn: string;
    importTitle: string;
    importDesc: string;
    selectFileBtn: string;
    importTextBtn: string;
    errJsonArray: string;
    errJsonEmpty: string;
    errJsonSyntax: string;
    okJsonImported: (count: number) => string;
    pinDesc: string;
    newPinLabel: string;
    newPinPlaceholder: string;
    confirmPinLabel: string;
    confirmPinPlaceholder: string;
    savePinBtn: string;
    errPinLength: string;
    errPinMismatch: string;
    okPinSaved: string;
    tabBatch: string;
    existingSeriesLabel: string;
    newSeriesOption: string;
    clearFormBtn: string;
    addEpisodeKeepHint: string;
    addEpisodeToSeriesBtn: string;
    batchToSeriesBtn: string;
    batchTitle: string;
    batchSubtitle: string;
    batchPasteLabel: string;
    batchPastePlaceholder: string;
    batchDetectedTitle: string;
    batchNoLinksHint: string;
    batchFolderWarning: string;
    batchSaveAllBtn: (count: number) => string;
    batchOkAdded: (count: number) => string;
    moviesGroupTitle: string;
    seriesGroupTitle: string;
    quickSeasonShort: string;
    quickEpisodeShort: string;
  };
  syncPlayer: {
    homeSmartTvBtn: string;
    modeLabels: {
      youtube: string;
      video: string;
      game: string;
      external: string;
    };
    youtubePlaceholder: string;
    videoPlaceholder: string;
    externalPlaceholder: string;
    loadAndPlayBtn: string;
    playBtn: string;
    pauseBtn: string;
    syncTimeBtn: string;
    reloadGameBtn: string;
    openLocalBtn: string;
    invalidYoutubeHint: string;
    externalSyncedDesc: string;
    lslSyncedTag: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  pt: {
    tabs: {
      cinema: 'Cinema',
      livetv: 'TV Ao Vivo',
      streaming: 'Streaming',
      games: 'Jogos',
      radio: 'Rádios',
      store: 'Loja',
      primfeed: 'Primfeed',
      youtube: 'YouTube',
      google: 'Google',
      adult: 'Adulto (+18)',
    },
    header: {
      searchPlaceholder: 'Buscar filmes, rádios ou Google...',
      clearSearch: 'Limpar busca',
      googleBtn: 'Google',
      adminBtn: 'Gerenciar',
      languageLabel: 'Idioma',
      menuBtn: 'Menu TV',
      menuTitle: 'Central de Canais Nexus TV',
      menuSubtitle: 'Escolha um aplicativo para abrir em tela cheia',
      closeMenu: 'Fechar Menu',
      uiSoundsOn: 'Sons da TV ativados',
      uiSoundsOff: 'Sons da TV silenciados',
      homeSmartTvBtn: 'Home / Smart TV',
      syncedRoomLabel: 'Sala Sync',
    },
    cinema: {
      title: 'Meu Cinema & Séries',
      subtitle: 'Reprodução direta via Google Drive com seletor de temporadas e episódios',
      manageBtn: 'Gerenciar',
      filters: {
        all: 'Todos',
        movies: 'Filmes',
        series: 'Séries',
        anime: 'Animes',
      },
      expandPlayer: 'Tela Cheia',
      showCatalog: 'Mostrar Catálogo',
      sampleBadge: 'Item de Demonstração',
      sampleFallbackDesc: 'Este é um título de exemplo para demonstrar o layout da Smart TV.',
      pasteRealDriveBtn: 'Colar Link Real do Google Drive (Admin)',
      emptyTitle: 'Nenhum título cadastrado nesta categoria.',
      emptyBtn: 'Adicionar Filme ou Série',
      catalogTitle: 'Catálogo',
      clickToWatch: 'Clique para assistir',
      noResults: 'Nenhum resultado encontrado para',
      watchingNow: 'Reproduzindo Agora',
      watch: 'Dar Play',
      playNow: 'Dar Play Agora',
      backToCover: 'Ver Capa',
      folderBadge: 'Pasta Google Drive',
      openDriveFolder: 'Abrir Pasta no Drive',
      folderHint: 'Pasta completa no Google Drive — escolha a temporada ou episódio no player',
      season: 'Temporada',
      episode: 'Episódio',
      prevEpisode: 'Episódio anterior',
      nextEpisode: 'Próximo episódio',
      nextEpisodeBtn: 'Próximo Ep.',
      episodeSeqLabel: 'Sequência',
      autoNextOff: 'Auto: Manual',
      autoNext22: 'Auto: 22 min',
      autoNext45: 'Auto: 45 min',
      autoCountdown: 'Próx. em',
      epShort: 'ep.',
      epsShort: 'eps.',
      seasonsAndEpisodes: 'Temporadas & Episódios',
      backToCatalog: 'Catálogo',
      chooseSeason: 'Temporada',
      chooseEpisode: 'Episódio',
      seasonSingular: 'temp.',
      seasonsPlural: 'temps.',
      episodesOfSeason: 'Episódios',
      noEpisodesInSeason: 'Nenhum episódio cadastrado nesta temporada.',
      addEpisodeShortcut: '+ Episódio',
      categories: {
        Filme: 'Filme',
        Série: 'Série',
        Anime: 'Anime',
      },
    },
    livetv: {
      title: 'TV Ao Vivo & Filmes Grátis',
      subtitle: 'Plataformas gratuitas sem assinatura ou cadastro — abertura direta na TV',
      homeHint: 'Use a Casinha (Home) do Second Life para voltar à TV',
      watchNow: 'Assistir Agora',
      freeTag: '100% Grátis',
      platforms: {
        pluto: {
          categoryLabel: 'TV Ao Vivo e Filmes',
          subtitle: 'Canais ao vivo 24h e filmes sob demanda totalmente grátis',
        },
        plex: {
          categoryLabel: 'Streaming Gratuito',
          subtitle: 'Milhares de filmes, séries e canais ao vivo sem assinatura',
        },
        runtime: {
          categoryLabel: 'Cinema e Canais',
          subtitle: 'Cinema de ação, suspense, comédia e canais temáticos grátis',
        },
        vix: {
          categoryLabel: 'Entretenimento',
          subtitle: 'Novelas, filmes dublados, séries e transmissões gratuitas',
        },
        rakuten: {
          categoryLabel: 'Filmes e TV',
          subtitle: 'Catálogo gratuito com filmes internacionais e canais ao vivo',
        },
        'yt-movies': {
          categoryLabel: 'Acervo Oficial',
          subtitle: 'Seleção oficial de longas completos gratuitos no YouTube',
        },
      },
    },
    streaming: {
      title: 'Serviços de Streaming',
      subtitle: 'Acesse suas assinaturas favoritas diretamente na tela da TV (entre com sua conta)',
      homeHint: 'Use a Casinha (Home) do Second Life para voltar à Smart TV',
      openService: 'Abrir Serviço',
      loginTag: 'Conta Própria',
      noResults: 'Nenhum serviço encontrado para',
      platforms: {
        netflix: {
          categoryLabel: 'Filmes & Séries',
          subtitle: 'Séries originais, filmes premiados, animes e documentários',
        },
        max: {
          categoryLabel: 'HBO & Warner',
          subtitle: 'Produções HBO, Warner Bros., DC, séries e grandes estreias',
        },
        disney: {
          categoryLabel: 'Disney & Marvel',
          subtitle: 'Disney, Pixar, Marvel, Star Wars, National Geographic e ESPN',
        },
        globoplay: {
          categoryLabel: 'Brasil & Ao Vivo',
          subtitle: 'Novelas, séries nacionais, realities, esportes e TV Globo ao vivo',
        },
        prime: {
          categoryLabel: 'Amazon Prime',
          subtitle: 'Amazon Originals, sucessos de bilheteria e canais adicionais',
        },
        appletv: {
          categoryLabel: 'Apple Originals',
          subtitle: 'Séries exclusivas e filmes premiados Apple em alta definição',
        },
        paramount: {
          categoryLabel: 'Cinema & Esportes',
          subtitle: 'Sucessos Paramount, Showtime, Nickelodeon e futebol ao vivo',
        },
        crunchyroll: {
          categoryLabel: 'Animes',
          subtitle: 'O maior acervo oficial de animes legendados e dublados',
        },
      },
    },
    games: {
      title: 'Jogos & Arcade TV',
      subtitle: 'Jogue clássicos diretamente no player da Smart TV sem sair da tela',
      badge: 'Arcade Direto na TV',
      playNow: 'Jogar na TV',
      backToGames: 'Voltar aos Jogos',
      reloadGame: 'Reiniciar',
      fullscreen: 'Expandir Tela',
      exitFullscreen: 'Reduzir Tela',
      directPlayerTag: 'Player Interno',
      controlsTip: 'Clique na tela do jogo para ativar teclado ou conecte um controle USB',
      comingSoonLabel: 'Slot Arcade',
      comingSoonTitle: 'Novo Jogo em Breve',
      comingSoonDesc: 'Espaço reservado para adicionar mais clássicos ao catálogo de jogos da TV.',
      noResults: 'Nenhum jogo encontrado para',
      items: {
        're-3': {
          platform: 'PlayStation · PSX Arcade',
          genre: 'Survival Horror · Clássico',
          description:
            'Sobreviva ao caos de Raccoon City enfrentando o implacável Nemesis diretamente no player da Smart TV.',
        },
      },
    },
    radio: {
      title: 'Rádios Online',
      subtitle: 'Continua tocando em segundo plano enquanto você navega pela TV',
      addBtn: 'Adicionar Rádio',
      closeFormBtn: 'Fechar Formulário',
      nameLabel: 'Nome da Rádio',
      namePlaceholder: 'Ex: Club Night SL',
      genreLabel: 'Gênero',
      urlLabel: 'URL do Stream (.mp3 / .aac / Shoutcast / Icecast)',
      urlPlaceholder: 'https://servidor.com/stream.mp3',
      saveBtn: 'Salvar Rádio',
      allGenres: 'Todas',
      errNoName: 'Informe o nome da estação de rádio.',
      errBadUrl: 'Informe uma URL válida iniciando com http:// ou https://',
      playingNow: 'Tocando agora',
      clickToTune: 'Clique para sintonizar',
      customCountry: 'Customizada',
      removeAria: 'Remover rádio',
      genres: {
        'Rádios do Brasil': 'Rádios do Brasil',
        Sertanejo: 'Sertanejo',
        'Forró': 'Forró',
        Country: 'Country',
        'Dark Country': 'Dark Country',
        'Lo-Fi / Chill Beats': 'Lo-Fi / Chill Beats',
        'Pop & Hits Internacionais': 'Pop & Hits Internacionais',
        'Rock Clássico': 'Rock Clássico',
        'Eletrônica / Club / Deep House': 'Eletrônica / Club / Deep House',
        'Synthwave / Cyberpunk': 'Synthwave / Cyberpunk',
      },
      defaultTitle: 'Rádio Smart TV',
      selectStation: 'Selecione uma estação',
      prevStation: 'Estação anterior',
      nextStation: 'Próxima estação',
      playRadio: 'Tocar rádio',
      pauseRadio: 'Pausar rádio',
      muteRadio: 'Silenciar rádio',
      unmuteRadio: 'Ativar som',
      streamLoadError: (name) =>
        `Não foi possível iniciar "${name}". Verifique a conexão ou tente outra estação.`,
    },
    store: {
      title: 'Loja & Vitrine',
      subtitle: 'Links oficiais de compras, catálogos e lojas selecionadas para o Second Life',
      homeHint: 'Use a Casinha (Home) do Second Life para voltar à Smart TV',
      featuredBadge: 'Vitrine Oficial & Parcerias',
      marketplaceTitle: 'Second Life Marketplace',
      marketplaceDesc:
        'Acesse o marketplace oficial do Second Life diretamente na tela da TV ou navegue pelos links da loja cadastrados abaixo.',
      openMarketplaceBtn: 'Abrir Marketplace SL',
      openLinkBtn: 'Acessar na Loja',
      allCategories: 'Todos',
      awaitingTitle: 'Vitrine pronta para receber seus links',
      awaitingDesc:
        'Envie os links da sua loja no chat e eles serão adicionados aqui com botões grandes para navegação no Second Life.',
      slotLabel: 'Espaço Reservado',
      slotTitle: 'Link da Loja em Breve',
      slotDesc: 'Envie o endereço e o nome do produto ou loja para publicar este card.',
      noResults: 'Nenhum item da loja encontrado para',
    },
    primfeed: {
      title: 'Primfeed',
      subtitle: 'Acesso dedicado à rede social dos residentes do Second Life',
      homeHint: 'Use a Casinha (Home) do Second Life para voltar à Smart TV',
      badge: 'Rede Social do Second Life',
      headline: 'Primfeed.com',
      description:
        'Abra o Primfeed em tela cheia diretamente na Smart TV para curtir postagens, seguir criadores e acompanhar novidades do metaverso.',
      openNowBtn: 'Abrir Primfeed Agora',
      accessOnTv: 'Acessar na TV',
      shortcuts: {
        feedTitle: 'Feed Principal',
        feedDesc: 'Acompanhe fotos, atualizações e postagens recentes dos residentes.',
        exploreTitle: 'Explorar & Eventos',
        exploreDesc: 'Descubra novas regiões, lojas, fotografia virtual e eventos ao vivo.',
        photosTitle: 'Fotografia Second Life',
        photosDesc: 'Veja snapshots em alta resolução e inspirações da comunidade.',
      },
    },
    youtube: {
      title: 'YouTube TV',
      subtitle: 'Reproduza vídeos em modo embed direto na TV ou abra o portal completo',
      openSiteBtn: 'Abrir YouTube.com',
      expandBtn: 'Expandir Player',
      restoreBtn: 'Mostrar Controles',
      inputPlaceholder: 'Cole o link do YouTube (ex: youtu.be/...) ou digite um termo de busca...',
      playBtn: 'Reproduzir',
      featuredTitles: {
        'yt-filme-acao': 'No Vale das Sombras — Filme Completo Dublado',
        'yt-filme-drama': 'Um Novo Recomeço — Filme Completo Dublado',
        'yt-anime-sage': 'The Strongest Sage · Ep. 1 (Dublado)',
        'yt-anime-leadale': 'In the Land of Leadale · Ep. 1 (Dublado)',
        'yt-desenho-picapau': 'Pica-Pau — Episódio Completo em Português',
        'yt-desenho-monica': 'Turma da Mônica — Cine Gibi 1 (Filme Completo)',
      },
    },
    google: {
      title: 'Pesquisa Google',
      subtitle: 'Digite qualquer termo e aperte Enter para pesquisar diretamente na tela da TV',
      searchPlaceholder: 'O que você quer pesquisar no Google hoje?',
      searchBtn: 'Pesquisar no Google',
      hint: 'Ao pesquisar, use a Casinha (Home) do Second Life para retornar para a Smart TV',
      shortcutsTitle: 'Atalhos Rápidos na Web',
      shortcuts: {
        imagesTitle: 'Google Imagens',
        imagesDesc: 'Busque fotos, referências visuais e wallpapers em tela cheia.',
        newsTitle: 'Google Notícias',
        newsDesc: 'Acompanhe os destaques do Brasil e do mundo em tempo real.',
        translateTitle: 'Google Tradutor',
        translateDesc: 'Traduza textos e conversas rapidamente entre idiomas.',
        slTitle: 'Second Life Web',
        slDesc: 'Pesquise eventos, lojas e guias do Second Life no Google.',
      },
    },
    adult: {
      gateTitle: 'Verificação de Idade (+18)',
      gateDesc:
        'Esta área contém links para portais adultos. Confirme que você tem 18 anos ou mais para visualizar os canais, sem necessidade de senha.',
      enterBtn: 'Tenho +18 Anos · Entrar',
      title: 'Conteúdo Adulto (+18)',
      subtitle: 'Acesso direto na tela principal da TV para evitar bloqueios de exibição',
      hideBtn: 'Ocultar Aba (+18)',
      openPortal: 'Abrir Portal',
      fullscreenTag: 'Tela Cheia',
      categoryLabel: 'Acesso Direto +18',
      sites: {
        pornhub: 'Portal de vídeos adultos em alta definição',
        xvideos: 'Streaming direto de vídeos adultos',
        erome: 'Álbuns e vídeos compartilhados pela comunidade',
        hentailegendado: 'Animes adultos legendados em português e streaming direto',
      },
    },
    externalModal: {
      openingLabel: 'Abrindo na Tela da TV',
      cancelAria: 'Cancelar redirecionamento',
      homeNotice:
        'Clique no ícone da Casinha (Home) na barra superior do Second Life quando quiser voltar para a Smart TV.',
      redirectingIn: 'Redirecionando automaticamente em',
      toLabel: 'para',
      cancelBtn: 'Cancelar',
      openNowBtn: 'Abrir Agora',
    },
    admin: {
      title: 'Gerenciar Catálogo & Admin',
      subtitle: 'Conversão automática do Google Drive para /preview · Salvo no navegador',
      closeAria: 'Fechar painel admin',
      loginTitle: 'Acesso do Dono da TV',
      loginHint: 'Senha padrão inicial: 1234',
      pinPlaceholder: 'Digite a senha do Admin...',
      wrongPin: 'Senha incorreta. O padrão inicial é 1234.',
      enterBtn: 'Entrar no Gerenciador',
      tabAdd: 'Adicionar Título',
      tabEditing: 'Editando Item',
      tabCatalog: 'Catálogo',
      tabJson: 'Importar / Exportar JSON',
      tabSecurity: 'Alterar PIN',
      titleLabel: 'Título *',
      titlePlaceholder: 'Ex: Matrix ou Cyberpunk Edgerunners',
      categoryLabel: 'Categoria *',
      yearLabel: 'Ano',
      seasonLabel: 'Temporada',
      episodeLabel: 'Episódio',
      episodeTitleLabel: 'Nome do Episódio (opcional)',
      episodeTitlePlaceholder: 'Ex: Piloto / O Despertar',
      driveUrlLabel: 'Link de Compartilhamento do Google Drive *',
      driveConvertedPrefix: 'Embed convertido:',
      driveInvalidHint:
        'Aguardando um link válido do Google Drive (contendo /file/d/ID, /folders/ID ou ?id=ID).',
      coverUrlLabel: 'URL da Capa (opcional)',
      synopsisLabel: 'Sinopse (opcional)',
      synopsisPlaceholder: 'Breve descrição do título...',
      cancelEditBtn: 'Cancelar Edição',
      saveChangesBtn: 'Salvar Alterações',
      addCatalogBtn: 'Adicionar ao Catálogo',
      errNoTitle: 'Informe o título do filme, série ou anime.',
      errInvalidDrive: 'Cole um link válido de compartilhamento do Google Drive (ou o ID).',
      okUpdated: 'Item atualizado e salvo no navegador.',
      okAdded: 'Novo título adicionado ao catálogo.',
      listSubtitle: 'Gerencie todos os filmes, episódios de séries e animes cadastrados.',
      restoreDefaultsBtn: 'Restaurar Exemplos',
      editBtn: 'Editar',
      deleteBtn: 'Excluir',
      exportTitle: 'Exportar Backup em JSON',
      exportDesc: 'Baixe seu catálogo completo para compartilhar ou restaurar em outra TV.',
      downloadJsonBtn: 'Baixar JSON',
      importTitle: 'Importar Catálogo JSON',
      importDesc: 'Envie um arquivo .json ou cole o conteúdo abaixo.',
      selectFileBtn: 'Selecionar Arquivo',
      importTextBtn: 'Importar Texto JSON',
      errJsonArray: 'O JSON precisa ser uma lista de itens.',
      errJsonEmpty: 'Nenhum item válido encontrado no JSON.',
      errJsonSyntax: 'Formato JSON inválido. Verifique a sintaxe.',
      okJsonImported: (count) => `${count} item(ns) importado(s) e salvo(s) com sucesso.`,
      pinDesc: 'Este PIN protege o acesso ao Gerenciador de Catálogo & Admin da Smart TV.',
      newPinLabel: 'Novo PIN',
      newPinPlaceholder: 'Mínimo 4 dígitos/caracteres',
      confirmPinLabel: 'Confirmar Novo PIN',
      confirmPinPlaceholder: 'Repita o novo PIN',
      savePinBtn: 'Salvar Novo PIN',
      errPinLength: 'O novo PIN deve ter pelo menos 4 caracteres.',
      errPinMismatch: 'Os dois campos do novo PIN não conferem.',
      okPinSaved: 'PIN atualizado com sucesso.',
      tabBatch: 'Vários Links (Lote)',
      existingSeriesLabel: 'Série ou Anime já cadastrada',
      newSeriesOption: '+ Cadastrar nova série / título',
      clearFormBtn: 'Limpar / Novo Título',
      addEpisodeKeepHint:
        'Ao salvar um episódio, o nome e a capa da série continuam preenchidos para você definir o próximo episódio rapidamente.',
      addEpisodeToSeriesBtn: '+ Episódio',
      batchToSeriesBtn: '+ Lote',
      batchTitle: 'Adicionar Vários Episódios Separados',
      batchSubtitle:
        'Cole vários links individuais da sua pasta do Google Drive (mesmo misturados/fora de ordem) e defina a temporada e o número exato de cada episódio.',
      batchPasteLabel:
        'Cole os links individuais dos arquivos no Google Drive (um por linha)',
      batchPastePlaceholder:
        'https://drive.google.com/file/d/LINK_DO_EP_09/view\nhttps://drive.google.com/file/d/LINK_DO_EP_12/view',
      batchDetectedTitle: 'Links detectados — defina Temporada e Episódio de cada um',
      batchNoLinksHint:
        'Cole os links individuais dos episódios acima para escolher a temporada e o número exato de cada um.',
      batchFolderWarning:
        'Links de pasta (/folders/) foram ignorados no lote. Copie os links individuais de cada arquivo de vídeo dentro da pasta do Drive para numerar cada episódio separadamente.',
      batchSaveAllBtn: (count) => `Salvar ${count} Episódio(s) no Catálogo`,
      batchOkAdded: (count) => `${count} episódio(s) adicionados e organizados com sucesso.`,
      moviesGroupTitle: 'Filmes',
      seriesGroupTitle: 'Séries & Animes (Organizados por Temporada e Episódio)',
      quickSeasonShort: 'Temp.',
      quickEpisodeShort: 'Ep.',
    },
    syncPlayer: {
      homeSmartTvBtn: 'Home / Smart TV',
      modeLabels: {
        youtube: 'YouTube Sincronizado',
        video: 'Vídeo HTML5 Sincronizado',
        game: 'Arcade na TV · Resident Evil 3',
        external: 'Portal Externo na Tela',
      },
      youtubePlaceholder: 'Cole o link do YouTube (watch?v=, youtu.be/, shorts/, embed/)...',
      videoPlaceholder: 'Cole a URL direta do vídeo (.mp4, .webm, .ogg)...',
      externalPlaceholder: 'Cole a URL externa para exibir na Smart TV...',
      loadAndPlayBtn: 'Carregar & Tocar',
      playBtn: 'Play',
      pauseBtn: 'Pause',
      syncTimeBtn: 'Sincronizar Tempo',
      reloadGameBtn: 'Reiniciar Jogo',
      openLocalBtn: 'Abrir Link Agora',
      invalidYoutubeHint: 'Cole acima um link válido do YouTube para iniciar para todos os avatares.',
      externalSyncedDesc:
        'Este endereço externo está ativo para a TV. Se o script LSL estiver conectado, a prim do Second Life já foi atualizada para todos.',
      lslSyncedTag: 'LSL Prim Conectada',
    },
  },
  en: {
    tabs: {
      cinema: 'Cinema',
      livetv: 'Live TV',
      streaming: 'Streaming',
      games: 'Games',
      radio: 'Radio',
      store: 'Store',
      primfeed: 'Primfeed',
      youtube: 'YouTube',
      google: 'Google',
      adult: 'Adult (+18)',
    },
    header: {
      searchPlaceholder: 'Search movies, radio or Google...',
      clearSearch: 'Clear search',
      googleBtn: 'Google',
      adminBtn: 'Manage',
      languageLabel: 'Language',
      menuBtn: 'TV Menu',
      menuTitle: 'Nexus TV App Launcher',
      menuSubtitle: 'Select an app or channel to open',
      closeMenu: 'Close Menu',
      uiSoundsOn: 'TV UI sounds on',
      uiSoundsOff: 'TV UI sounds muted',
      homeSmartTvBtn: 'Home / Smart TV',
      syncedRoomLabel: 'Sync Room',
    },
    cinema: {
      title: 'My Cinema & Series',
      subtitle: 'Direct Google Drive playback with season and episode selector',
      manageBtn: 'Manage',
      filters: {
        all: 'All',
        movies: 'Movies',
        series: 'Series',
        anime: 'Anime',
      },
      expandPlayer: 'Fullscreen',
      showCatalog: 'Show Catalog',
      sampleBadge: 'Demo Item',
      sampleFallbackDesc: 'This is a sample title demonstrating the Smart TV layout.',
      pasteRealDriveBtn: 'Paste Real Google Drive Link (Admin)',
      emptyTitle: 'No titles added in this category.',
      emptyBtn: 'Add Movie or Series',
      catalogTitle: 'Catalog',
      clickToWatch: 'Click to watch',
      noResults: 'No results found for',
      watchingNow: 'Now Playing',
      watch: 'Play',
      playNow: 'Play Now',
      backToCover: 'Show Cover',
      folderBadge: 'Google Drive Folder',
      openDriveFolder: 'Open Drive Folder',
      folderHint: 'Full Google Drive folder — pick a season or episode inside the player',
      season: 'Season',
      episode: 'Episode',
      prevEpisode: 'Previous episode',
      nextEpisode: 'Next episode',
      nextEpisodeBtn: 'Next Ep.',
      episodeSeqLabel: 'Sequence',
      autoNextOff: 'Auto: Manual',
      autoNext22: 'Auto: 22 min',
      autoNext45: 'Auto: 45 min',
      autoCountdown: 'Next in',
      epShort: 'ep.',
      epsShort: 'eps.',
      seasonsAndEpisodes: 'Seasons & Episodes',
      backToCatalog: 'Catalog',
      chooseSeason: 'Season',
      chooseEpisode: 'Episode',
      seasonSingular: 'season',
      seasonsPlural: 'seasons',
      episodesOfSeason: 'Episodes',
      noEpisodesInSeason: 'No episodes added for this season.',
      addEpisodeShortcut: '+ Episode',
      categories: {
        Filme: 'Movie',
        Série: 'Series',
        Anime: 'Anime',
      },
    },
    livetv: {
      title: 'Live TV & Free Movies',
      subtitle: 'Free streaming platforms with no subscription or sign-up required',
      homeHint: 'Click the Second Life Home icon to return to the TV',
      watchNow: 'Watch Now',
      freeTag: '100% Free',
      platforms: {
        pluto: {
          categoryLabel: 'Live TV & Movies',
          subtitle: '24/7 live channels and on-demand movies completely free',
        },
        plex: {
          categoryLabel: 'Free Streaming',
          subtitle: 'Thousands of free movies, shows and live TV channels',
        },
        runtime: {
          categoryLabel: 'Movies & Channels',
          subtitle: 'Action, thriller, comedy films and free themed channels',
        },
        vix: {
          categoryLabel: 'Entertainment',
          subtitle: 'Movies, series, dramas and live entertainment at no cost',
        },
        rakuten: {
          categoryLabel: 'Movies & TV',
          subtitle: 'Free catalog featuring international films and live channels',
        },
        'yt-movies': {
          categoryLabel: 'Official Library',
          subtitle: 'Official selection of full-length free movies on YouTube',
        },
      },
    },
    streaming: {
      title: 'Streaming Services',
      subtitle: 'Launch your favorite subscription platforms directly on the TV screen',
      homeHint: 'Use the Second Life Home icon to return to the Smart TV',
      openService: 'Open Service',
      loginTag: 'Your Account',
      noResults: 'No streaming services found for',
      platforms: {
        netflix: {
          categoryLabel: 'Movies & Series',
          subtitle: 'Original series, award-winning films, anime, and documentaries',
        },
        max: {
          categoryLabel: 'HBO & Warner',
          subtitle: 'HBO originals, Warner Bros., DC, acclaimed series, and blockbusters',
        },
        disney: {
          categoryLabel: 'Disney & Marvel',
          subtitle: 'Disney, Pixar, Marvel, Star Wars, National Geographic, and ESPN',
        },
        globoplay: {
          categoryLabel: 'Brazil & Live TV',
          subtitle: 'Brazilian dramas, series, live sports, and live TV channels',
        },
        prime: {
          categoryLabel: 'Amazon Prime',
          subtitle: 'Amazon Originals, hit movies, and add-on live channels',
        },
        appletv: {
          categoryLabel: 'Apple Originals',
          subtitle: 'Exclusive series and acclaimed Apple original films',
        },
        paramount: {
          categoryLabel: 'Movies & Sports',
          subtitle: 'Paramount hits, Showtime, Nickelodeon, and live sports',
        },
        crunchyroll: {
          categoryLabel: 'Anime',
          subtitle: 'The largest official library of subbed and dubbed anime',
        },
      },
    },
    games: {
      title: 'TV Arcade & Games',
      subtitle: 'Play classics directly inside the main Smart TV player without leaving the screen',
      badge: 'Built-in TV Arcade',
      playNow: 'Play on TV',
      backToGames: 'Back to Games',
      reloadGame: 'Restart',
      fullscreen: 'Expand Screen',
      exitFullscreen: 'Shrink Screen',
      directPlayerTag: 'Direct Player',
      controlsTip: 'Click inside the game screen for keyboard focus or plug in a USB gamepad',
      comingSoonLabel: 'Arcade Slot',
      comingSoonTitle: 'More Games Soon',
      comingSoonDesc: 'Reserved slot for adding upcoming classic titles to the TV arcade.',
      noResults: 'No games found for',
      items: {
        're-3': {
          platform: 'PlayStation · PSX Arcade',
          genre: 'Survival Horror · Classic',
          description:
            'Survive the Raccoon City outbreak and face the relentless Nemesis right inside the Smart TV player.',
        },
      },
    },
    radio: {
      title: 'Online Radio',
      subtitle: 'Keeps playing in the background while you browse other TV channels',
      addBtn: 'Add Radio',
      closeFormBtn: 'Close Form',
      nameLabel: 'Station Name',
      namePlaceholder: 'e.g. Club Night SL',
      genreLabel: 'Genre',
      urlLabel: 'Stream URL (.mp3 / .aac / Shoutcast / Icecast)',
      urlPlaceholder: 'https://server.com/stream.mp3',
      saveBtn: 'Save Station',
      allGenres: 'All',
      errNoName: 'Please enter the radio station name.',
      errBadUrl: 'Please enter a valid stream URL starting with http:// or https://',
      playingNow: 'Playing now',
      clickToTune: 'Click to tune in',
      customCountry: 'Custom',
      removeAria: 'Remove station',
      genres: {
        'Rádios do Brasil': 'Brazilian Radio',
        Sertanejo: 'Sertanejo',
        'Forró': 'Forró',
        Country: 'Country',
        'Dark Country': 'Dark Country',
        'Lo-Fi / Chill Beats': 'Lo-Fi / Chill Beats',
        'Pop & Hits Internacionais': 'Pop & International Hits',
        'Rock Clássico': 'Classic Rock',
        'Eletrônica / Club / Deep House': 'Electronic / Club / Deep House',
        'Synthwave / Cyberpunk': 'Synthwave / Cyberpunk',
      },
      defaultTitle: 'Smart TV Radio',
      selectStation: 'Select a station',
      prevStation: 'Previous station',
      nextStation: 'Next station',
      playRadio: 'Play radio',
      pauseRadio: 'Pause radio',
      muteRadio: 'Mute radio',
      unmuteRadio: 'Unmute radio',
      streamLoadError: (name) =>
        `Could not start "${name}". Check your connection or try another station.`,
    },
    store: {
      title: 'Store & Showcase',
      subtitle: 'Official shopping links, catalogs, and curated Second Life stores',
      homeHint: 'Use the Second Life Home icon to return to the Smart TV',
      featuredBadge: 'Official Showcase & Stores',
      marketplaceTitle: 'Second Life Marketplace',
      marketplaceDesc:
        'Open the official Second Life Marketplace directly on your TV screen or browse the curated store links below.',
      openMarketplaceBtn: 'Open SL Marketplace',
      openLinkBtn: 'Visit Store',
      allCategories: 'All',
      awaitingTitle: 'Showcase ready for your store links',
      awaitingDesc:
        'Send your store links in chat anytime and they will appear here as large TV-friendly cards.',
      slotLabel: 'Reserved Slot',
      slotTitle: 'Store Link Coming Soon',
      slotDesc: 'Share the store URL and title to publish this showcase card.',
      noResults: 'No store items found for',
    },
    primfeed: {
      title: 'Primfeed',
      subtitle: 'Dedicated access to the Second Life resident social network',
      homeHint: 'Use the Second Life Home icon to return to the Smart TV',
      badge: 'Second Life Social Network',
      headline: 'Primfeed.com',
      description:
        'Open Primfeed in fullscreen right on your Smart TV to like posts, follow creators, and keep up with the metaverse.',
      openNowBtn: 'Open Primfeed Now',
      accessOnTv: 'Launch on TV',
      shortcuts: {
        feedTitle: 'Main Feed',
        feedDesc: 'Follow recent photos, updates, and community posts from residents.',
        exploreTitle: 'Explore & Events',
        exploreDesc: 'Discover new regions, creators, virtual photography, and live events.',
        photosTitle: 'Second Life Photography',
        photosDesc: 'Browse high-resolution snapshots and creative showcases.',
      },
    },
    youtube: {
      title: 'YouTube TV',
      subtitle: 'Watch videos in embed mode inside the TV or launch the full website',
      openSiteBtn: 'Open YouTube.com',
      expandBtn: 'Expand Player',
      restoreBtn: 'Show Controls',
      inputPlaceholder: 'Paste a YouTube link (e.g. youtu.be/...) or type a search query...',
      playBtn: 'Play',
      featuredTitles: {
        'yt-filme-acao': 'In the Valley of Shadows — Full Dubbed Movie',
        'yt-filme-drama': 'A New Beginning — Full Dubbed Movie',
        'yt-anime-sage': 'The Strongest Sage · Ep. 1 (PT Dub)',
        'yt-anime-leadale': 'In the Land of Leadale · Ep. 1 (PT Dub)',
        'yt-desenho-picapau': 'Woody Woodpecker — Full Episode (PT-BR)',
        'yt-desenho-monica': "Monica's Gang — Cine Gibi 1 (Full Movie)",
      },
    },
    google: {
      title: 'Google Search',
      subtitle: 'Type any query and press Enter to search directly on your TV screen',
      searchPlaceholder: 'What do you want to search on Google today?',
      searchBtn: 'Search Google',
      hint: 'After searching, use the Second Life Home icon to return to the Smart TV',
      shortcutsTitle: 'Quick Web Shortcuts',
      shortcuts: {
        imagesTitle: 'Google Images',
        imagesDesc: 'Browse photos, visual references, and wallpapers in fullscreen.',
        newsTitle: 'Google News',
        newsDesc: 'Read top headlines and live stories from around the world.',
        translateTitle: 'Google Translate',
        translateDesc: 'Quickly translate phrases and conversations across languages.',
        slTitle: 'Second Life Web',
        slDesc: 'Search Second Life destinations, events, and guides on Google.',
      },
    },
    adult: {
      gateTitle: 'Age Verification (+18)',
      gateDesc:
        'This section contains links to adult portals. Confirm you are 18 or older to view the channels — no password required.',
      enterBtn: 'I am 18+ · Enter',
      title: 'Adult Content (+18)',
      subtitle: 'Direct launch on the main TV screen to prevent frame blocking',
      hideBtn: 'Hide Tab (+18)',
      openPortal: 'Open Portal',
      fullscreenTag: 'Fullscreen',
      categoryLabel: 'Direct Access +18',
      sites: {
        pornhub: 'High-definition adult video portal',
        xvideos: 'Direct adult video streaming',
        erome: 'Community shared albums and videos',
        hentailegendado: 'Subtitled adult anime streaming portal',
      },
    },
    externalModal: {
      openingLabel: 'Opening on TV Screen',
      cancelAria: 'Cancel redirect',
      homeNotice:
        'Click the Home icon on the top bar of Second Life whenever you want to return to the Smart TV.',
      redirectingIn: 'Redirecting automatically in',
      toLabel: 'to',
      cancelBtn: 'Cancel',
      openNowBtn: 'Open Now',
    },
    admin: {
      title: 'Catalog & Admin Manager',
      subtitle: 'Automatic Google Drive /preview conversion · Saved locally',
      closeAria: 'Close admin modal',
      loginTitle: 'TV Owner Access',
      loginHint: 'Default initial PIN: 1234',
      pinPlaceholder: 'Enter Admin PIN...',
      wrongPin: 'Incorrect PIN. Default initial PIN is 1234.',
      enterBtn: 'Enter Manager',
      tabAdd: 'Add Title',
      tabEditing: 'Editing Item',
      tabCatalog: 'Catalog',
      tabJson: 'Import / Export JSON',
      tabSecurity: 'Change PIN',
      titleLabel: 'Title *',
      titlePlaceholder: 'e.g. Matrix or Cyberpunk Edgerunners',
      categoryLabel: 'Category *',
      yearLabel: 'Year',
      seasonLabel: 'Season',
      episodeLabel: 'Episode',
      episodeTitleLabel: 'Episode Title (optional)',
      episodeTitlePlaceholder: 'e.g. Pilot / Awakening',
      driveUrlLabel: 'Google Drive Share Link *',
      driveConvertedPrefix: 'Converted embed:',
      driveInvalidHint:
        'Waiting for a valid Google Drive link containing /file/d/ID, /folders/ID, or ?id=ID.',
      coverUrlLabel: 'Cover Image URL (optional)',
      synopsisLabel: 'Synopsis (optional)',
      synopsisPlaceholder: 'Short description of the title...',
      cancelEditBtn: 'Cancel Edit',
      saveChangesBtn: 'Save Changes',
      addCatalogBtn: 'Add to Catalog',
      errNoTitle: 'Please enter the movie, series, or anime title.',
      errInvalidDrive: 'Paste a valid Google Drive share link (or file ID).',
      okUpdated: 'Item updated and saved in browser.',
      okAdded: 'New title added to catalog.',
      listSubtitle: 'Manage all registered movies, series episodes, and anime.',
      restoreDefaultsBtn: 'Restore Samples',
      editBtn: 'Edit',
      deleteBtn: 'Delete',
      exportTitle: 'Export JSON Backup',
      exportDesc: 'Download your full catalog to share or restore on another TV.',
      downloadJsonBtn: 'Download JSON',
      importTitle: 'Import JSON Catalog',
      importDesc: 'Upload a .json file or paste JSON content below.',
      selectFileBtn: 'Select File',
      importTextBtn: 'Import JSON Text',
      errJsonArray: 'JSON must be an array of items.',
      errJsonEmpty: 'No valid items found in JSON.',
      errJsonSyntax: 'Invalid JSON format. Check syntax.',
      okJsonImported: (count) => `${count} item(s) imported and saved successfully.`,
      pinDesc: 'This PIN protects access to the Smart TV Catalog & Admin Manager.',
      newPinLabel: 'New PIN',
      newPinPlaceholder: 'Minimum 4 characters',
      confirmPinLabel: 'Confirm New PIN',
      confirmPinPlaceholder: 'Repeat new PIN',
      savePinBtn: 'Save New PIN',
      errPinLength: 'New PIN must be at least 4 characters long.',
      errPinMismatch: 'PIN confirmation does not match.',
      okPinSaved: 'PIN updated successfully.',
      tabBatch: 'Batch Episodes',
      existingSeriesLabel: 'Pick existing series or anime',
      newSeriesOption: '+ Create new series / title',
      clearFormBtn: 'Clear / New Title',
      addEpisodeKeepHint:
        'After saving an episode, the series title and cover stay filled so you can immediately add the next episode link.',
      addEpisodeToSeriesBtn: '+ Episode',
      batchToSeriesBtn: '+ Batch',
      batchTitle: 'Add Multiple Separate Episode Links',
      batchSubtitle:
        'Paste multiple individual Google Drive file links from your folder (even out of order) and set the exact Season and Episode number for each.',
      batchPasteLabel: 'Paste individual Google Drive file links (one per line)',
      batchPastePlaceholder:
        'https://drive.google.com/file/d/EPISODE_09_LINK/view\nhttps://drive.google.com/file/d/EPISODE_12_LINK/view',
      batchDetectedTitle: 'Detected links — set Season & Episode for each file',
      batchNoLinksHint:
        'Paste individual episode file links above to assign the exact season and episode number to each.',
      batchFolderWarning:
        'Folder links (/folders/) were skipped in batch mode. Open the folder in Google Drive and copy individual video file links so each episode can be numbered accurately.',
      batchSaveAllBtn: (count) => `Save ${count} Episode(s) to Catalog`,
      batchOkAdded: (count) => `${count} episode(s) added and organized successfully.`,
      moviesGroupTitle: 'Movies',
      seriesGroupTitle: 'Series & Anime (Grouped by Season & Episode)',
      quickSeasonShort: 'S',
      quickEpisodeShort: 'Ep.',
    },
    syncPlayer: {
      homeSmartTvBtn: 'Home / Smart TV',
      modeLabels: {
        youtube: 'Synced YouTube',
        video: 'Synced HTML5 Video',
        game: 'TV Arcade · Resident Evil 3',
        external: 'External Web Portal',
      },
      youtubePlaceholder: 'Paste a YouTube URL (watch?v=, youtu.be/, shorts/, embed/)...',
      videoPlaceholder: 'Paste a direct video URL (.mp4, .webm, .ogg)...',
      externalPlaceholder: 'Paste an external URL to load on the Smart TV...',
      loadAndPlayBtn: 'Load & Play',
      playBtn: 'Play',
      pauseBtn: 'Pause',
      syncTimeBtn: 'Sync Time',
      reloadGameBtn: 'Restart Game',
      openLocalBtn: 'Open Link Now',
      invalidYoutubeHint: 'Paste a valid YouTube link above to start synced playback for all avatars.',
      externalSyncedDesc:
        'This external URL is active on the TV. When connected to an LSL HTTP-in script, the Second Life prim updates automatically for everyone.',
      lslSyncedTag: 'LSL Prim Linked',
    },
  },
};
