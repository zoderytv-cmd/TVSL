export type MediaCategory = 'Filme' | 'Série' | 'Anime';

export interface CatalogItem {
  id: string;
  title: string;
  category: MediaCategory;
  driveUrl: string;
  embedUrl: string;
  coverUrl?: string;
  season?: number;
  episode?: number;
  episodeTitle?: string;
  year?: string;
  synopsis?: string;
  isSample?: boolean;
  isFolder?: boolean;
}

export type RadioGenre =
  | 'Rádios do Brasil'
  | 'Sertanejo'
  | 'Forró'
  | 'Country'
  | 'Dark Country'
  | 'Lo-Fi / Chill Beats'
  | 'Pop & Hits Internacionais'
  | 'Rock Clássico'
  | 'Eletrônica / Club / Deep House'
  | 'Synthwave / Cyberpunk';

export interface RadioStation {
  id: string;
  name: string;
  genre: RadioGenre;
  streamUrl: string;
  country?: string;
  isCustom?: boolean;
}

export type TvTab =
  | 'cinema'
  | 'livetv'
  | 'streaming'
  | 'games'
  | 'radio'
  | 'store'
  | 'primfeed'
  | 'youtube'
  | 'google'
  | 'adult';

export interface EpisodeFeedItem {
  id: string;
  series?: string;
  title: string;
  type: 'video' | string;
  url: string;
}

export interface ExternalPlatform {
  id: string;
  name: string;
  subtitle: string;
  url: string;
  accentHex: string;
  categoryLabel: string;
  imageUrl?: string;
  logoUrl?: string;
  logoSurface?: 'light' | 'dark';
}

export interface GameItem {
  id: string;
  title: string;
  platform: string;
  genre: string;
  description: string;
  embedUrl: string;
  coverUrl?: string;
  accentHex: string;
}

export interface StoreLinkItem {
  id: string;
  name: string;
  subtitle: string;
  url: string;
  category: string;
  badge?: string;
  accentHex?: string;
  imageUrl?: string;
}

export interface PendingExternalRedirect {
  title: string;
  url: string;
  subtitle?: string;
}

export interface SeriesAdminPreset {
  title: string;
  category: MediaCategory;
  coverUrl?: string;
  year?: string;
  season?: number;
  mode?: 'form' | 'batch';
}

