import horizonteCover from '../assets/images/cinema_horizonte_orbital_1797403197569.jpg';
import neoVeridiaCover from '../assets/images/series_neo_veridia_1797403197601.jpg';
import laminaAstralCover from '../assets/images/anime_lamina_astral_1797403197503.jpg';
import bigBangCover from '../assets/images/series_big_bang_cover_1797439305725.jpg';
import type {
  CatalogItem,
  ExternalPlatform,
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
  },
  {
    id: 'plex',
    name: 'Plex Free Movies & TV',
    subtitle: 'Milhares de filmes, séries e canais ao vivo sem assinatura',
    url: 'https://watch.plex.tv',
    accentHex: '#f59e0b',
    categoryLabel: 'Streaming Gratuito',
  },
  {
    id: 'runtime',
    name: 'Runtime TV',
    subtitle: 'Cinema de ação, suspense, comédia e canais temáticos grátis',
    url: 'https://www.runtime.tv',
    accentHex: '#06b6d4',
    categoryLabel: 'Cinema e Canais',
  },
  {
    id: 'vix',
    name: 'ViX Grátis',
    subtitle: 'Novelas, filmes dublados, séries e transmissões gratuitas',
    url: 'https://vix.com',
    accentHex: '#f97316',
    categoryLabel: 'Entretenimento',
  },
  {
    id: 'rakuten',
    name: 'Rakuten TV Free',
    subtitle: 'Catálogo gratuito com filmes internacionais e canais ao vivo',
    url: 'https://www.rakuten.tv',
    accentHex: '#ec4899',
    categoryLabel: 'Filmes e TV',
  },
  {
    id: 'yt-movies',
    name: 'YouTube Filmes Gratuitos',
    subtitle: 'Seleção oficial de longas completos gratuitos com anúncios',
    url: 'https://www.youtube.com/feed/storefront?bp=kgEmCGQSIlBMSFBUeFR4dEMwa3F6Y1hRazB3Z25xUXhJbU5aZz0%3D',
    accentHex: '#ef4444',
    categoryLabel: 'Acervo Oficial',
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
  },
  {
    id: 'max',
    name: 'Max (HBO)',
    subtitle: 'Produções HBO, Warner Bros., DC, séries e grandes sucessos',
    url: 'https://www.max.com',
    accentHex: '#3b82f6',
    categoryLabel: 'Assinatura',
  },
  {
    id: 'disney',
    name: 'Disney+',
    subtitle: 'Disney, Pixar, Marvel, Star Wars, National Geographic e ESPN',
    url: 'https://www.disneyplus.com',
    accentHex: '#0ea5e9',
    categoryLabel: 'Assinatura',
  },
  {
    id: 'globoplay',
    name: 'Globoplay',
    subtitle: 'Novelas, séries nacionais, Big Brother, esportes e canais ao vivo',
    url: 'https://globoplay.globo.com',
    accentHex: '#f43f5e',
    categoryLabel: 'Brasil & Ao Vivo',
  },
  {
    id: 'prime',
    name: 'Prime Video',
    subtitle: 'Amazon Originals, lançamentos de cinema e canais ao vivo',
    url: 'https://www.primevideo.com',
    accentHex: '#00a8e1',
    categoryLabel: 'Assinatura',
  },
  {
    id: 'appletv',
    name: 'Apple TV+',
    subtitle: 'Séries exclusivas e filmes originais Apple em alta qualidade',
    url: 'https://tv.apple.com',
    accentHex: '#e2e8f0',
    categoryLabel: 'Originais',
  },
  {
    id: 'paramount',
    name: 'Paramount+',
    subtitle: 'Sucessos da Paramount, Showtime, Nickelodeon e futebol ao vivo',
    url: 'https://www.paramountplus.com',
    accentHex: '#60a5fa',
    categoryLabel: 'Assinatura',
  },
  {
    id: 'crunchyroll',
    name: 'Crunchyroll',
    subtitle: 'O maior catálogo oficial de animes legendados e dublados',
    url: 'https://www.crunchyroll.com',
    accentHex: '#f97316',
    categoryLabel: 'Animes',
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
  },
  {
    id: 'xvideos',
    name: 'XVideos',
    subtitle: 'Streaming direto de vídeos adultos',
    url: 'https://www.xvideos.com',
    accentHex: '#ef4444',
    categoryLabel: 'Acesso Direto +18',
  },
  {
    id: 'erome',
    name: 'Erome',
    subtitle: 'Álbuns e vídeos compartilhados pela comunidade',
    url: 'https://www.erome.com',
    accentHex: '#ec4899',
    categoryLabel: 'Acesso Direto +18',
  },
];

export const YOUTUBE_FEATURED_EMBEDS = [
  {
    id: 'yt-lofi',
    title: 'Lofi Hip Hop Radio — Beats para Relaxar',
    channel: 'Lofi Girl',
    videoId: 'jfKfPfyJRdk',
  },
  {
    id: 'yt-synth',
    title: 'Synthwave Radio — Chill Synth & Retro',
    channel: 'Lofi Girl Synthwave',
    videoId: '4xDzrJKXOOY',
  },
  {
    id: 'yt-nasa',
    title: 'NASA Live — Transmissão da Terra ao Vivo',
    channel: 'NASA',
    videoId: '21X5lGlDOfg',
  },
];

// Links da aba Loja — adicione ou atualize os itens enviados pelo usuário aqui
export const STORE_ITEMS: StoreLinkItem[] = [];

