import horizonteCover from '../assets/images/cinema_horizonte_orbital_1797403197569.jpg';
import neoVeridiaCover from '../assets/images/series_neo_veridia_1797403197601.jpg';
import laminaAstralCover from '../assets/images/anime_lamina_astral_1797403197503.jpg';
import bigBangCover from '../assets/images/series_big_bang_cover_1797439305725.jpg';
import type {
  CatalogItem,
  ExternalPlatform,
  GameItem,
  RadioGenre,
  RadioStation,
  StoreLinkItem,
} from '../types/tv';

export const DEFAULT_ADMIN_PIN = '1234';

export const STORAGE_KEYS = {
  CATALOG: 'nexus_sl_tv_catalog_v1',
  CATALOG_SEEDED_IDS: 'nexus_sl_tv_catalog_seeded_ids_v1',
  RADIOS: 'nexus_sl_tv_custom_radios_v1',
  ADMIN_PIN: 'nexus_sl_tv_admin_pin_v1',
  VOLUME: 'nexus_sl_tv_volume_v1',
  LANGUAGE: 'nexus_sl_tv_lang_v1',
  UI_SOUNDS: 'nexus_sl_tv_ui_sounds_v1',
} as const;

// Catálogo oficial + itens de exemplo pré-cadastrados
export const DEFAULT_CATALOG: CatalogItem[] = [
  {
    id: 'curated-tbbt-1',
    title: 'Big Bang: A Teoria',
    category: 'Série',
    season: 1,
    episode: 1,
    episodeTitle: 'Ep. 09 — A Polarização Cooper-Hofstadter',
    driveUrl: 'https://drive.google.com/file/d/1olroLRgeo-3ZRHgJfBTIl-51VENqJQ-P/view?usp=sharing',
    embedUrl: 'https://drive.google.com/file/d/1olroLRgeo-3ZRHgJfBTIl-51VENqJQ-P/preview',
    coverUrl: bigBangCover,
    year: '2007',
    synopsis:
      'Leonard e Sheldon discordam sobre como apresentar uma pesquisa científica conjunta e colocam a amizade à prova.',
    isFolder: false,
    isSample: false,
  },
  {
    id: 'curated-tbbt-2',
    title: 'Big Bang: A Teoria',
    category: 'Série',
    season: 1,
    episode: 2,
    episodeTitle: 'Ep. 12 — A Dualidade de Jerusalém',
    driveUrl: 'https://drive.google.com/file/d/1rvQ9snzH524YXR-qd0epvqZ8yIMMD9lO/view?usp=sharing',
    embedUrl: 'https://drive.google.com/file/d/1rvQ9snzH524YXR-qd0epvqZ8yIMMD9lO/preview',
    coverUrl: bigBangCover,
    year: '2007',
    synopsis:
      'A chegada de um jovem prodígio ainda mais inteligente abala a confiança de Sheldon no laboratório.',
    isFolder: false,
    isSample: false,
  },
  {
    id: 'curated-tbbt-3',
    title: 'Big Bang: A Teoria',
    category: 'Série',
    season: 1,
    episode: 3,
    episodeTitle: 'Ep. 14 — A Aniquilação do Nerdvana',
    driveUrl: 'https://drive.google.com/file/d/1Qr_voSm2gb3CcyVG9BB9SCmD0-kOAj0m/view?usp=sharing',
    embedUrl: 'https://drive.google.com/file/d/1Qr_voSm2gb3CcyVG9BB9SCmD0-kOAj0m/preview',
    coverUrl: bigBangCover,
    year: '2007',
    synopsis:
      'Os rapazes compram uma réplica em tamanho real da Máquina do Tempo e causam confusão no prédio.',
    isFolder: false,
    isSample: false,
  },
  {
    id: 'curated-tbbt-4',
    title: 'Big Bang: A Teoria',
    category: 'Série',
    season: 1,
    episode: 4,
    episodeTitle: 'Ep. 17 — O Fator Tangerina',
    driveUrl: 'https://drive.google.com/file/d/180h2JD6i14K5Pvnx-XZf5raMeMvRhwhM/view?usp=sharing',
    embedUrl: 'https://drive.google.com/file/d/180h2JD6i14K5Pvnx-XZf5raMeMvRhwhM/preview',
    coverUrl: bigBangCover,
    year: '2007',
    synopsis:
      'Leonard finalmente convida Penny para sair e pede conselhos improváveis a Sheldon sobre o Gato de Schrödinger.',
    isFolder: false,
    isSample: false,
  },
  {
    id: 'sample-movie-1',
    title: 'Horizonte Orbital',
    category: 'Filme',
    driveUrl: 'https://drive.google.com/file/d/EXEMPLO_HORIZONTE_ORBITAL_01/view?usp=sharing',
    embedUrl: 'https://drive.google.com/file/d/EXEMPLO_HORIZONTE_ORBITAL_01/preview',
    coverUrl: horizonteCover,
    year: '2026',
    synopsis:
      'Uma missão solitária nos limites de um planeta anelado revela um sinal antigo escondido na órbita profunda.',
    isSample: true,
  },
  {
    id: 'sample-series-1',
    title: 'Crônicas de Neo-Veridia',
    category: 'Série',
    season: 1,
    episode: 1,
    episodeTitle: 'Sombra na Passarela de Vidro',
    driveUrl: 'https://drive.google.com/file/d/EXEMPLO_NEO_VERIDIA_T01E01/view?usp=sharing',
    embedUrl: 'https://drive.google.com/file/d/EXEMPLO_NEO_VERIDIA_T01E01/preview',
    coverUrl: neoVeridiaCover,
    year: '2026',
    synopsis:
      'Um investigador de dados em uma metrópole chuvosa segue rastros criptografados através dos distritos suspensos.',
    isSample: true,
  },
  {
    id: 'sample-anime-1',
    title: 'Lâmina Astral',
    category: 'Anime',
    season: 1,
    episode: 1,
    episodeTitle: 'O Eclipse da Cidadela',
    driveUrl: 'https://drive.google.com/file/d/EXEMPLO_LAMINA_ASTRAL_T01E01/view?usp=sharing',
    embedUrl: 'https://drive.google.com/file/d/EXEMPLO_LAMINA_ASTRAL_T01E01/preview',
    coverUrl: laminaAstralCover,
    year: '2026',
    synopsis:
      'Durante o eclipse milenar, uma piloto desperta o núcleo luminoso capaz de defender a última cidadela orbital.',
    isSample: true,
  },
];

export const RADIO_GENRES: RadioGenre[] = [
  'Rádios do Brasil',
  'Lo-Fi / Chill Beats',
  'Pop & Hits Internacionais',
  'Rock Clássico',
  'Eletrônica / Club / Deep House',
  'Synthwave / Cyberpunk',
];

export const DEFAULT_RADIO_STATIONS: RadioStation[] = [
  {
    id: 'br-jovem-pan-sp',
    name: 'Jovem Pan 100.9 FM (SP)',
    genre: 'Rádios do Brasil',
    streamUrl: 'https://stream.zeno.fm/c45wbq2us3buv',
    country: 'Brasil',
  },
  {
    id: 'br-jovem-pan-mp3',
    name: 'Jovem Pan FM 99.1 (MP3)',
    genre: 'Rádios do Brasil',
    streamUrl: 'https://8062.brasilstream.com.br/mp3',
    country: 'Brasil',
  },
  {
    id: 'br-radio-mix-sp',
    name: 'Rádio Mix 106.3 FM (SP)',
    genre: 'Rádios do Brasil',
    streamUrl: 'https://playerservices.streamtheworld.com/api/livestream-redirect/MIXFM_SAOPAULO.mp3',
    country: 'Brasil',
  },
  {
    id: 'lofi-groovesalad',
    name: 'SomaFM Groove Salad',
    genre: 'Lo-Fi / Chill Beats',
    streamUrl: 'https://ice2.somafm.com/groovesalad-128-mp3',
    country: 'EUA',
  },
  {
    id: 'lofi-lush',
    name: 'SomaFM Lush Chill',
    genre: 'Lo-Fi / Chill Beats',
    streamUrl: 'https://ice2.somafm.com/lush-128-mp3',
    country: 'EUA',
  },
  {
    id: 'pop-poptron',
    name: 'SomaFM PopTron',
    genre: 'Pop & Hits Internacionais',
    streamUrl: 'https://ice2.somafm.com/poptron-128-mp3',
    country: 'EUA',
  },
  {
    id: 'pop-radioparadise',
    name: 'Radio Paradise Main Mix',
    genre: 'Pop & Hits Internacionais',
    streamUrl: 'https://stream.radioparadise.com/aac-128',
    country: 'Internacional',
  },
  {
    id: 'rock-paradise',
    name: 'Radio Paradise Rock',
    genre: 'Rock Clássico',
    streamUrl: 'https://stream.radioparadise.com/rock-128',
    country: 'Internacional',
  },
  {
    id: 'rock-u80s',
    name: 'SomaFM Underground 80s',
    genre: 'Rock Clássico',
    streamUrl: 'https://ice2.somafm.com/u80s-128-mp3',
    country: 'EUA',
  },
  {
    id: 'elec-beatblender',
    name: 'SomaFM Beat Blender',
    genre: 'Eletrônica / Club / Deep House',
    streamUrl: 'https://ice2.somafm.com/beatblender-128-mp3',
    country: 'EUA',
  },
  {
    id: 'elec-fluid',
    name: 'SomaFM Fluid Deep',
    genre: 'Eletrônica / Club / Deep House',
    streamUrl: 'https://ice2.somafm.com/fluid-128-mp3',
    country: 'EUA',
  },
  {
    id: 'synth-nightride',
    name: 'Nightride FM Synthwave',
    genre: 'Synthwave / Cyberpunk',
    streamUrl: 'https://stream.nightride.fm/nightride.m4a',
    country: 'Internacional',
  },
  {
    id: 'synth-chillsynth',
    name: 'Nightride Chillsynth',
    genre: 'Synthwave / Cyberpunk',
    streamUrl: 'https://stream.nightride.fm/chillsynth.m4a',
    country: 'Internacional',
  },
  {
    id: 'synth-vaporwaves',
    name: 'SomaFM Vaporwaves',
    genre: 'Synthwave / Cyberpunk',
    streamUrl: 'https://ice2.somafm.com/vaporwaves-128-mp3',
    country: 'EUA',
  },
];

export const FREE_TV_PLATFORMS: ExternalPlatform[] = [
  {
    id: 'pluto',
    name: 'Pluto TV',
    subtitle: 'Canais ao vivo 24h e filmes sob demanda totalmente grátis',
    url: 'https://pluto.tv',
    accentHex: '#f59e0b',
    categoryLabel: 'TV Ao Vivo e Filmes',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/84/MDR_Kripo_live.jpg/500px-MDR_Kripo_live.jpg',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/5/5b/Pluto_TV_logo_2024_black.svg',
    logoSurface: 'light',
  },
  {
    id: 'plex',
    name: 'Plex Free Movies & TV',
    subtitle: 'Milhares de filmes, séries e canais ao vivo sem assinatura',
    url: 'https://watch.plex.tv',
    accentHex: '#f59e0b',
    categoryLabel: 'Streaming Gratuito',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ef/Projecteur_cin%C3%A9matographique_35mm.jpg/500px-Projecteur_cin%C3%A9matographique_35mm.jpg',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/7/7b/Plex_logo_2022.svg',
    logoSurface: 'light',
  },
  {
    id: 'runtime',
    name: 'Runtime TV',
    subtitle: 'Cinema de ação, suspense, comédia e canais temáticos grátis',
    url: 'https://www.runtime.tv',
    accentHex: '#06b6d4',
    categoryLabel: 'Cinema e Canais',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/41/IMAX_camera_1.jpg/500px-IMAX_camera_1.jpg',
    logoUrl: 'https://www.google.com/s2/favicons?domain=runtime.tv&sz=128',
    logoSurface: 'dark',
  },
  {
    id: 'vix',
    name: 'ViX Grátis',
    subtitle: 'Novelas, filmes dublados, séries e transmissões gratuitas',
    url: 'https://vix.com',
    accentHex: '#f97316',
    categoryLabel: 'Entretenimento',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/24/ACL2009SBH.jpg/500px-ACL2009SBH.jpg',
    logoUrl: 'https://www.google.com/s2/favicons?domain=vix.com&sz=128',
    logoSurface: 'dark',
  },
  {
    id: 'rakuten',
    name: 'Rakuten TV Free',
    subtitle: 'Catálogo gratuito com filmes internacionais e canais ao vivo',
    url: 'https://www.rakuten.tv',
    accentHex: '#ec4899',
    categoryLabel: 'Filmes e TV',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d6/Popcorn_-_Studio_-_2011.jpg/500px-Popcorn_-_Studio_-_2011.jpg',
    logoUrl: 'https://www.google.com/s2/favicons?domain=rakuten.tv&sz=128',
    logoSurface: 'dark',
  },
  {
    id: 'yt-movies',
    name: 'YouTube Filmes Gratuitos',
    subtitle: 'Seleção oficial de longas completos gratuitos com anúncios',
    url: 'https://www.youtube.com/feed/storefront?bp=kgEmCGQSIlBMSFBUeFR4dEMwa3F6Y1hRazB3Z25xUXhJbU5aZz0%3D',
    accentHex: '#ef4444',
    categoryLabel: 'Acervo Oficial',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b1/Ptuj%2C_city_cinema.jpg/500px-Ptuj%2C_city_cinema.jpg',
    logoUrl:
      'https://upload.wikimedia.org/wikipedia/commons/0/09/YouTube_full-color_icon_%282017%29.svg',
    logoSurface: 'dark',
  },
];

export const STREAMING_PLATFORMS: ExternalPlatform[] = [
  {
    id: 'netflix',
    name: 'Netflix',
    subtitle: 'Séries originais, filmes premiados, animes e documentários',
    url: 'https://www.netflix.com',
    accentHex: '#e50914',
    categoryLabel: 'Assinatura',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b1/Ptuj%2C_city_cinema.jpg/500px-Ptuj%2C_city_cinema.jpg',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/0/08/Netflix_2015_logo.svg',
    logoSurface: 'dark',
  },
  {
    id: 'max',
    name: 'Max (HBO)',
    subtitle: 'Produções HBO, Warner Bros., DC, séries e grandes sucessos',
    url: 'https://www.max.com',
    accentHex: '#3b82f6',
    categoryLabel: 'Assinatura',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fb/Hff-filmfest-muc-2019.jpg/500px-Hff-filmfest-muc-2019.jpg',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/b/b3/HBO_Max_%282025%29.svg',
    logoSurface: 'light',
  },
  {
    id: 'disney',
    name: 'Disney+',
    subtitle: 'Disney, Pixar, Marvel, Star Wars, National Geographic e ESPN',
    url: 'https://www.disneyplus.com',
    accentHex: '#0ea5e9',
    categoryLabel: 'Assinatura',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e6/Cinderella_Castle%2C_Magic_Kingdom_%282026%29.jpg/500px-Cinderella_Castle%2C_Magic_Kingdom_%282026%29.jpg',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/6/64/Disney%2B_2024.svg',
    logoSurface: 'dark',
  },
  {
    id: 'globoplay',
    name: 'Globoplay',
    subtitle: 'Novelas, séries nacionais, Big Brother, esportes e canais ao vivo',
    url: 'https://globoplay.globo.com',
    accentHex: '#f43f5e',
    categoryLabel: 'Brasil & Ao Vivo',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/98/Cidade_Maravilhosa.jpg/500px-Cidade_Maravilhosa.jpg',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/f/fe/Globoplay_logo.svg',
    logoSurface: 'light',
  },
  {
    id: 'prime',
    name: 'Prime Video',
    subtitle: 'Amazon Originals, lançamentos de cinema e canais ao vivo',
    url: 'https://www.primevideo.com',
    accentHex: '#00a8e1',
    categoryLabel: 'Assinatura',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/47/New_york_times_square-terabass.jpg/500px-New_york_times_square-terabass.jpg',
    logoUrl:
      'https://upload.wikimedia.org/wikipedia/commons/c/ca/Amazon_Prime_Video_logo_%282024%29.svg',
    logoSurface: 'dark',
  },
  {
    id: 'appletv',
    name: 'Apple TV+',
    subtitle: 'Séries exclusivas e filmes originais Apple em alta qualidade',
    url: 'https://tv.apple.com',
    accentHex: '#e2e8f0',
    categoryLabel: 'Originais',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/43/ESO-VLT-Laser-phot-33a-07.jpg/500px-ESO-VLT-Laser-phot-33a-07.jpg',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/2/28/Apple_TV_Plus_Logo.svg',
    logoSurface: 'light',
  },
  {
    id: 'paramount',
    name: 'Paramount+',
    subtitle: 'Sucessos da Paramount, Showtime, Nickelodeon e futebol ao vivo',
    url: 'https://www.paramountplus.com',
    accentHex: '#60a5fa',
    categoryLabel: 'Assinatura',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f8/View_of_Mount_Fuji_from_%C5%8Cwakudani_20211202.jpg/500px-View_of_Mount_Fuji_from_%C5%8Cwakudani_20211202.jpg',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/a/a5/Paramount_Plus.svg',
    logoSurface: 'light',
  },
  {
    id: 'crunchyroll',
    name: 'Crunchyroll',
    subtitle: 'O maior catálogo oficial de animes legendados e dublados',
    url: 'https://www.crunchyroll.com',
    accentHex: '#f97316',
    categoryLabel: 'Animes',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/60/Sotokanda%2C_Akihabara_Electric_Town_at_night_20231114.png/500px-Sotokanda%2C_Akihabara_Electric_Town_at_night_20231114.png',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/f/f6/Crunchyroll_Logo.svg',
    logoSurface: 'light',
  },
];

export const ADULT_PLATFORMS: ExternalPlatform[] = [
  {
    id: 'pornhub',
    name: 'Pornhub',
    subtitle: 'Portal de vídeos adultos em alta definição',
    url: 'https://www.pornhub.com',
    accentHex: '#f59e0b',
    categoryLabel: 'Acesso Direto +18',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ee/Las_Vegas_Strip_09_2017_4897.jpg/500px-Las_Vegas_Strip_09_2017_4897.jpg',
    logoUrl: 'https://www.google.com/s2/favicons?domain=pornhub.com&sz=128',
  },
  {
    id: 'xvideos',
    name: 'XVideos',
    subtitle: 'Streaming direto de vídeos adultos',
    url: 'https://www.xvideos.com',
    accentHex: '#ef4444',
    categoryLabel: 'Acesso Direto +18',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/Kabukicho_red_gate_and_colorful_neon_street_signs_at_night%2C_Shinjuku%2C_Tokyo%2C_Japan.jpg/500px-Kabukicho_red_gate_and_colorful_neon_street_signs_at_night%2C_Shinjuku%2C_Tokyo%2C_Japan.jpg',
    logoUrl: 'https://www.google.com/s2/favicons?domain=xvideos.com&sz=128',
  },
  {
    id: 'erome',
    name: 'Erome',
    subtitle: 'Álbuns e vídeos compartilhados pela comunidade',
    url: 'https://www.erome.com',
    accentHex: '#ec4899',
    categoryLabel: 'Acesso Direto +18',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/32/Wikipedia_space_ibiza%2803%29.jpg/500px-Wikipedia_space_ibiza%2803%29.jpg',
    logoUrl: 'https://www.google.com/s2/favicons?domain=erome.com&sz=128',
  },
  {
    id: 'hentailegendado',
    name: 'Hentai Legendado',
    subtitle: 'Animes adultos legendados em português e streaming direto',
    url: 'https://hentailegendado.com/',
    accentHex: '#a855f7',
    categoryLabel: 'Acesso Direto +18',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dc/Colorful_neon_street_signs_in_Kabukich%C5%8D%2C_Shinjuku%2C_Tokyo.jpg/500px-Colorful_neon_street_signs_in_Kabukich%C5%8D%2C_Shinjuku%2C_Tokyo.jpg',
    logoUrl: 'https://www.google.com/s2/favicons?domain=hentailegendado.com&sz=128',
  },
];

export const YOUTUBE_FEATURED_EMBEDS = [
  {
    id: 'yt-filme-acao',
    category: 'Filme Completo',
    title: 'No Vale das Sombras — Filme Completo Dublado',
    channel: 'NetMovies',
    videoId: '2UElOgFxCXM',
    thumbnailUrl: 'https://i.ytimg.com/vi/2UElOgFxCXM/mqdefault.jpg',
  },
  {
    id: 'yt-filme-drama',
    category: 'Filme Completo',
    title: 'Um Novo Recomeço — Filme Completo Dublado',
    channel: 'NetMovies',
    videoId: 'WLlUFDnu3J4',
    thumbnailUrl: 'https://i.ytimg.com/vi/WLlUFDnu3J4/mqdefault.jpg',
  },
  {
    id: 'yt-anime-sage',
    category: 'Anime Dublado',
    title: 'The Strongest Sage · Ep. 1 (Dublado)',
    channel: 'Crunchyroll Brasil',
    videoId: 'HJ4oNle9GSk',
    thumbnailUrl: 'https://i.ytimg.com/vi/HJ4oNle9GSk/mqdefault.jpg',
  },
  {
    id: 'yt-anime-leadale',
    category: 'Anime Dublado',
    title: 'In the Land of Leadale · Ep. 1 (Dublado)',
    channel: 'Crunchyroll Brasil',
    videoId: 'z7aC2KMG564',
    thumbnailUrl: 'https://i.ytimg.com/vi/z7aC2KMG564/mqdefault.jpg',
  },
  {
    id: 'yt-desenho-picapau',
    category: 'Desenho',
    title: 'Pica-Pau — Episódio Completo em Português',
    channel: 'Pica-Pau Oficial',
    videoId: 'D53ojV77low',
    thumbnailUrl: 'https://i.ytimg.com/vi/D53ojV77low/mqdefault.jpg',
  },
  {
    id: 'yt-desenho-monica',
    category: 'Desenho',
    title: 'Turma da Mônica — Cine Gibi 1 (Filme Completo)',
    channel: 'Turma da Mônica',
    videoId: '7m-oXqZ1s3I',
    thumbnailUrl: 'https://i.ytimg.com/vi/7m-oXqZ1s3I/mqdefault.jpg',
  },
];

// Links da aba Loja — adicione ou atualize os itens enviados pelo usuário aqui
export const STORE_ITEMS: StoreLinkItem[] = [];

export const GAMES_CATALOG: GameItem[] = [
  {
    id: 're-3',
    title: 'Resident Evil 3: Nemesis',
    platform: 'PlayStation · PSX Arcade',
    genre: 'Survival Horror · Clássico',
    description:
      'Sobreviva ao caos de Raccoon City enfrentando o implacável Nemesis diretamente no player da Smart TV.',
    embedUrl: './re3.html',
    coverUrl: 'https://upload.wikimedia.org/wikipedia/en/a/a5/Resident_Evil_3_Cover.jpg',
    accentHex: '#ef4444',
  },
];

