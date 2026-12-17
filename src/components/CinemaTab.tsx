import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Film,
  Layers,
  ListVideo,
  Loader2,
  Maximize2,
  Minimize2,
  Play,
  Plus,
  RefreshCw,
  Settings,
  Sparkles,
  Timer,
  Tv,
} from 'lucide-react';
import type { Translations } from '../i18n/translations';
import type { CatalogItem, MediaCategory, SeriesAdminPreset } from '../types/tv';
import {
  extractDriveFileIdFromMediaUrl,
  fetchDriveFileName,
  getCachedDriveFileName,
} from '../utils/driveMetadata';
import { isDirectVideoUrl } from '../utils/mediaLinks';
import {
  playActionClick,
  playBackAction,
  playDpadStep,
  playModalOpen,
  playNavHover,
  playPlayStart,
} from '../utils/tvSounds';

interface CinemaTabProps {
  catalog: CatalogItem[];
  searchQuery: string;
  onOpenAdmin: () => void;
  onOpenAdminWithSeries?: (preset: SeriesAdminPreset) => void;
  onSyncVideo?: (videoUrl: string) => void;
  t: Translations['cinema'];
}

type FilterKey = 'all' | 'movies' | 'series' | 'anime';

const FILTER_MAP: Record<FilterKey, MediaCategory | null> = {
  all: null,
  movies: 'Filme',
  series: 'Série',
  anime: 'Anime',
};

function formatCountdown(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function CinemaTab({
  catalog,
  searchQuery,
  onOpenAdmin,
  onOpenAdminWithSeries,
  onSyncVideo,
  t,
}: CinemaTabProps) {
  const [filter, setFilter] = useState<FilterKey>('all');
  const [selectedId, setSelectedId] = useState<string>(() => catalog[0]?.id ?? '');
  const [isExpanded, setIsExpanded] = useState(false);
  const [isPlayerStarted, setIsPlayerStarted] = useState(false);
  const [rightPanelMode, setRightPanelMode] = useState<'catalog' | 'episodes'>('catalog');
  const [autoNextMinutes, setAutoNextMinutes] = useState<0 | 22 | 45>(22);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(22 * 60);
  const [playerMediaStatus, setPlayerMediaStatus] = useState<
    'idle' | 'loading' | 'ready' | 'playing' | 'paused' | 'error'
  >('idle');
  const [playerMediaError, setPlayerMediaError] = useState<string | null>(null);
  const [playerReloadNonce, setPlayerReloadNonce] = useState(0);

  const filteredCatalog = useMemo(() => {
    const targetCategory = FILTER_MAP[filter];
    const query = searchQuery.trim().toLowerCase();

    return catalog.filter((item) => {
      if (targetCategory && item.category !== targetCategory) return false;
      if (!query) return true;
      return (
        item.title.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        (item.episodeTitle?.toLowerCase().includes(query) ?? false) ||
        (item.synopsis?.toLowerCase().includes(query) ?? false)
      );
    });
  }, [catalog, filter, searchQuery]);

  const activeItem = useMemo(() => {
    return (
      catalog.find((item) => item.id === selectedId) ||
      filteredCatalog[0] ||
      catalog[0] ||
      null
    );
  }, [catalog, filteredCatalog, selectedId]);

  const isActiveEpisodic = Boolean(
    activeItem && (activeItem.category === 'Série' || activeItem.category === 'Anime')
  );

  const seriesEpisodes = useMemo(() => {
    if (!activeItem || (activeItem.category !== 'Série' && activeItem.category !== 'Anime')) {
      return [];
    }
    return catalog
      .filter(
        (item) =>
          item.category === activeItem.category &&
          item.title.trim().toLowerCase() === activeItem.title.trim().toLowerCase()
      )
      .sort((a, b) => {
        const sDiff = (a.season ?? 1) - (b.season ?? 1);
        if (sDiff !== 0) return sDiff;
        return (a.episode ?? 1) - (b.episode ?? 1);
      });
  }, [activeItem, catalog]);

  const [driveEpisodeNames, setDriveEpisodeNames] = useState<Record<string, string>>({});

  useEffect(() => {
    if (seriesEpisodes.length === 0) return;
    let cancelled = false;

    const toResolve: { itemId: string; driveId: string }[] = [];
    const hydrated: Record<string, string> = {};

    for (const ep of seriesEpisodes) {
      const hasGenericTitle =
        !ep.episodeTitle || /^epis[oó]dio\s+\d+$/i.test(ep.episodeTitle.trim());
      if (!hasGenericTitle) continue;
      const driveId =
        extractDriveFileIdFromMediaUrl(ep.driveUrl) ||
        extractDriveFileIdFromMediaUrl(ep.embedUrl);
      if (!driveId) continue;

      const cached = getCachedDriveFileName(driveId);
      if (cached) {
        hydrated[ep.id] = cached;
      } else {
        toResolve.push({ itemId: ep.id, driveId });
      }
    }

    if (Object.keys(hydrated).length > 0) {
      setDriveEpisodeNames((prev) => ({ ...prev, ...hydrated }));
    }

    if (toResolve.length === 0) return;

    void (async () => {
      const BATCH_SIZE = 5;
      for (let i = 0; i < toResolve.length; i += BATCH_SIZE) {
        if (cancelled) break;
        const chunk = toResolve.slice(i, i + BATCH_SIZE);
        const results = await Promise.allSettled(
          chunk.map(async ({ itemId, driveId }) => ({
            itemId,
            name: await fetchDriveFileName(driveId),
          }))
        );
        if (cancelled) break;
        const resolved: Record<string, string> = {};
        for (const res of results) {
          if (res.status === 'fulfilled' && res.value.name) {
            resolved[res.value.itemId] = res.value.name;
          }
        }
        if (Object.keys(resolved).length > 0) {
          setDriveEpisodeNames((prev) => ({ ...prev, ...resolved }));
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [seriesEpisodes]);

  const availableSeasons = useMemo(() => {
    const seasons = new Set<number>();
    seriesEpisodes.forEach((ep) => seasons.add(ep.season ?? 1));
    return Array.from(seasons).sort((a, b) => a - b);
  }, [seriesEpisodes]);

  const activeSeason = activeItem?.season ?? availableSeasons[0] ?? 1;
  const [browsingSeason, setBrowsingSeason] = useState<number>(activeSeason);

  useEffect(() => {
    setBrowsingSeason(activeSeason);
  }, [activeItem?.id, activeSeason]);

  useEffect(() => {
    if (!isActiveEpisodic || searchQuery.trim() !== '') {
      setRightPanelMode('catalog');
    }
  }, [isActiveEpisodic, searchQuery]);

  const episodesInActiveSeason = useMemo(() => {
    return seriesEpisodes.filter((ep) => (ep.season ?? 1) === activeSeason);
  }, [seriesEpisodes, activeSeason]);

  const episodesInBrowsingSeason = useMemo(() => {
    return seriesEpisodes.filter((ep) => (ep.season ?? 1) === browsingSeason);
  }, [seriesEpisodes, browsingSeason]);

  const currentEpisodeIndex = useMemo(() => {
    if (!activeItem) return -1;
    return seriesEpisodes.findIndex((ep) => ep.id === activeItem.id);
  }, [activeItem, seriesEpisodes]);

  const hasNextEpisode =
    currentEpisodeIndex >= 0 && currentEpisodeIndex < seriesEpisodes.length - 1;
  const nextEpisodeItem = hasNextEpisode ? seriesEpisodes[currentEpisodeIndex + 1] : null;

  const handleSelectSeason = (season: number, autoPlay = true) => {
    playDpadStep('next');
    setBrowsingSeason(season);
    const firstEp = seriesEpisodes.find((ep) => (ep.season ?? 1) === season);
    if (firstEp) {
      setSelectedId(firstEp.id);
      if (autoPlay) {
        setIsPlayerStarted(true);
      }
    }
  };

  const handleStepEpisode = useCallback(
    (delta: number) => {
      if (currentEpisodeIndex < 0) return;
      const next = seriesEpisodes[currentEpisodeIndex + delta];
      if (next) {
        setSelectedId(next.id);
        if (onSyncVideo && isDirectVideoUrl(next.embedUrl)) {
          onSyncVideo(next.embedUrl);
          return;
        }
        setIsPlayerStarted(true);
      }
    },
    [currentEpisodeIndex, seriesEpisodes, onSyncVideo]
  );

  // Reinicia o contador ao trocar de episódio ou alterar o tempo de auto-sequência
  useEffect(() => {
    setSecondsRemaining(autoNextMinutes * 60);
  }, [activeItem?.id, autoNextMinutes]);

  useEffect(() => {
    if (!isPlayerStarted || !activeItem) {
      setPlayerMediaStatus('idle');
      setPlayerMediaError(null);
      return;
    }
    setPlayerMediaStatus('loading');
    setPlayerMediaError(null);
  }, [isPlayerStarted, activeItem?.id, activeItem?.embedUrl, playerReloadNonce]);

  // Avança automaticamente do episódio 1 até terminar a sequência quando ativo
  useEffect(() => {
    if (
      !isPlayerStarted ||
      autoNextMinutes === 0 ||
      !hasNextEpisode ||
      !activeItem ||
      activeItem.driveUrl.includes('EXEMPLO_') ||
      isDirectVideoUrl(activeItem.embedUrl)
    ) {
      return;
    }

    const interval = window.setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          handleStepEpisode(1);
          return autoNextMinutes * 60;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isPlayerStarted, autoNextMinutes, hasNextEpisode, activeItem, handleStepEpisode]);

  const isSamplePlaceholder = activeItem?.driveUrl.includes('EXEMPLO_') ?? false;

  const displayCards = useMemo(() => {
    const seenSeries = new Set<string>();
    const result: {
      item: CatalogItem;
      firstEpisodeId: string;
      episodeCount: number;
      seasonCount: number;
    }[] = [];

    for (const item of filteredCatalog) {
      if (item.category === 'Série' || item.category === 'Anime') {
        const key = `${item.category}::${item.title.trim().toLowerCase()}`;
        if (seenSeries.has(key)) continue;
        seenSeries.add(key);

        const matchingEpisodes = catalog
          .filter(
            (c) =>
              c.category === item.category &&
              c.title.trim().toLowerCase() === item.title.trim().toLowerCase()
          )
          .sort((a, b) => {
            const sDiff = (a.season ?? 1) - (b.season ?? 1);
            if (sDiff !== 0) return sDiff;
            return (a.episode ?? 1) - (b.episode ?? 1);
          });

        const seasons = new Set<number>();
        matchingEpisodes.forEach((ep) => seasons.add(ep.season ?? 1));

        const firstEp = matchingEpisodes[0] ?? item;
        result.push({
          item: firstEp,
          firstEpisodeId: firstEp.id,
          episodeCount: matchingEpisodes.length,
          seasonCount: Math.max(1, seasons.size),
        });
      } else {
        result.push({ item, firstEpisodeId: item.id, episodeCount: 1, seasonCount: 1 });
      }
    }
    return result;
  }, [filteredCatalog, catalog]);

  const filterKeys: FilterKey[] = ['all', 'movies', 'series', 'anime'];

  const cycleAutoNext = () => {
    playActionClick();
    setAutoNextMinutes((prev) => (prev === 22 ? 45 : prev === 45 ? 0 : 22));
  };

  return (
    <div className="h-full flex flex-col gap-4 min-h-0">
      {/* Cabeçalho limpo estilo Android TV */}
      <div className="flex flex-wrap items-center justify-between gap-4 shrink-0">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-white">
            {t.title}
          </h2>
          <p className="text-base text-slate-400">{t.subtitle}</p>
        </div>

        <div className="flex items-center gap-3">
          <div
            role="tablist"
            aria-label={t.catalogTitle}
            className="flex items-center gap-1 p-1.5 rounded-2xl bg-white/[0.04] border border-white/10"
          >
            {filterKeys.map((key) => {
              const isActive = filter === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onMouseEnter={playNavHover}
                  onClick={() => {
                    playActionClick();
                    setFilter(key);
                  }}
                  className={`tv-tab-btn px-4 py-2 rounded-xl text-base font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#8b5cf6] text-white shadow-[0_0_20px_rgba(139,92,246,0.4)]'
                      : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
                  }`}
                >
                  {t.filters[key]}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onMouseEnter={playNavHover}
            onClick={() => {
              playModalOpen();
              onOpenAdmin();
            }}
            className="tv-tile flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/[0.06] hover:bg-[#8b5cf6]/20 border border-white/10 hover:border-[#8b5cf6]/50 text-base font-semibold text-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Settings className="w-5 h-5 text-[#06b6d4]" />
            <span>{t.manageBtn}</span>
          </button>
        </div>
      </div>

      {/* Palco Player + Catálogo */}
      <div className="flex-1 min-h-0 grid grid-cols-12 gap-5">
        <div
          className={`${
            isExpanded ? 'col-span-12' : 'col-span-12 lg:col-span-7 xl:col-span-8'
          } flex flex-col gap-3 min-h-0`}
        >
          <div className="relative aspect-video lg:aspect-auto lg:flex-1 min-h-[230px] rounded-2xl overflow-hidden tv-glass border border-white/15 bg-black flex flex-col">
            {activeItem ? (
              isSamplePlaceholder ? (
                <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
                  {activeItem.coverUrl && (
                    <img
                      src={activeItem.coverUrl}
                      alt={activeItem.title}
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover opacity-40 scale-105 blur-[2px]"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#090910] via-[#090910]/70 to-[#090910]/40" />

                  <div className="relative z-10 max-w-xl px-8 py-6 text-center flex flex-col items-center gap-4 tv-stage-enter">
                    <div className="w-16 h-16 rounded-2xl bg-[#8b5cf6]/25 border border-[#8b5cf6]/50 flex items-center justify-center text-[#06b6d4] shadow-[0_0_30px_rgba(139,92,246,0.3)]">
                      <Play className="w-8 h-8 fill-current" />
                    </div>
                    <div className="space-y-1.5">
                      <p className="text-sm font-semibold text-[#f59e0b]">
                        {t.sampleBadge} · {t.categories[activeItem.category]}
                      </p>
                      <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                        {activeItem.title}
                        {(activeItem.category === 'Série' || activeItem.category === 'Anime') &&
                          ` — T${String(activeItem.season ?? 1).padStart(2, '0')}E${String(
                            activeItem.episode ?? 1
                          ).padStart(2, '0')}`}
                      </h3>
                      <p className="text-base text-slate-300 leading-relaxed">
                        {activeItem.synopsis || t.sampleFallbackDesc}
                      </p>
                    </div>

                    <div className="w-full px-4 py-2.5 rounded-xl bg-black/60 border border-white/10 text-sm font-mono-tabular text-[#06b6d4] truncate">
                      {activeItem.embedUrl}
                    </div>

                    <button
                      type="button"
                      onMouseEnter={playNavHover}
                      onClick={() => {
                        playModalOpen();
                        onOpenAdmin();
                      }}
                      className="tv-tile px-6 py-3 rounded-xl bg-[#8b5cf6] hover:bg-[#7c3aed] text-white text-base font-semibold shadow-[0_0_24px_rgba(139,92,246,0.35)] cursor-pointer"
                    >
                      {t.pasteRealDriveBtn}
                    </button>
                  </div>
                </div>
              ) : !isPlayerStarted ? (
                <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
                  {activeItem.coverUrl && (
                    <img
                      src={activeItem.coverUrl}
                      alt={activeItem.title}
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover opacity-45 scale-105"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#090910] via-[#090910]/65 to-[#090910]/45" />

                  <div className="relative z-10 max-w-xl px-6 sm:px-8 py-6 text-center flex flex-col items-center gap-4 tv-stage-enter">
                    <button
                      type="button"
                      onMouseEnter={playNavHover}
                      onClick={() => {
                        if (onSyncVideo && isDirectVideoUrl(activeItem.embedUrl)) {
                          playPlayStart();
                          onSyncVideo(activeItem.embedUrl);
                          return;
                        }
                        playActionClick();
                        setIsPlayerStarted(true);
                      }}
                      aria-label={t.playNow}
                      className="tv-tile group w-20 h-20 rounded-full bg-[#8b5cf6] hover:bg-[#a855f7] border-2 border-white/40 flex items-center justify-center text-white shadow-[0_0_40px_rgba(139,92,246,0.7)] cursor-pointer"
                    >
                      <Play className="w-9 h-9 fill-current translate-x-0.5" />
                    </button>

                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-center gap-2 text-sm font-semibold">
                        <span className="text-[#06b6d4]">
                          {t.categories[activeItem.category]}
                        </span>
                        {activeItem.year && (
                          <>
                            <span className="text-slate-500">·</span>
                            <span className="text-slate-300 font-mono-tabular">
                              {activeItem.year}
                            </span>
                          </>
                        )}
                        {(activeItem.category === 'Série' || activeItem.category === 'Anime') && (
                          <>
                            <span className="text-slate-500">·</span>
                            <span className="text-[#f59e0b] font-mono-tabular">
                              {t.season} {activeItem.season ?? 1} · {t.episode}{' '}
                              {activeItem.episode ?? 1}
                            </span>
                          </>
                        )}
                      </div>

                      <h3 className="font-display text-2xl sm:text-4xl font-bold text-white">
                        {activeItem.title}
                      </h3>

                      {activeItem.episodeTitle && (
                        <p className="text-base font-semibold text-[#06b6d4]">
                          {activeItem.episodeTitle}
                        </p>
                      )}

                      {activeItem.synopsis && (
                        <p className="text-base text-slate-200 leading-relaxed line-clamp-3">
                          {activeItem.synopsis}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        onMouseEnter={playNavHover}
                        onClick={() => {
                          playPlayStart();
                          if (onSyncVideo && isDirectVideoUrl(activeItem.embedUrl)) {
                            onSyncVideo(activeItem.embedUrl);
                            return;
                          }
                          setIsPlayerStarted(true);
                        }}
                        className="tv-tile px-8 py-3.5 rounded-2xl bg-[#8b5cf6] hover:bg-[#7c3aed] text-white text-lg font-bold shadow-[0_0_28px_rgba(139,92,246,0.5)] flex items-center gap-2.5 cursor-pointer"
                      >
                        <Play className="w-5 h-5 fill-current" />
                        <span>{t.playNow}</span>
                      </button>

                      {isActiveEpisodic && seriesEpisodes.length > 0 && !isExpanded && (
                        <button
                          type="button"
                          onMouseEnter={playNavHover}
                          onClick={() => {
                            playActionClick();
                            setRightPanelMode('episodes');
                          }}
                          className="tv-tile px-5 py-3.5 rounded-2xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/20 text-white text-base font-semibold flex items-center gap-2 cursor-pointer"
                        >
                          <ListVideo className="w-5 h-5 text-[#06b6d4]" />
                          <span>{t.seasonsAndEpisodes}</span>
                        </button>
                      )}
                    </div>

                    {/* Seletor rápido de Temporada + Episódio direto na capa */}
                    {isActiveEpisodic && seriesEpisodes.length > 0 && (
                      <div className="w-full max-w-lg rounded-2xl bg-black/55 backdrop-blur-md border border-white/15 px-4 py-3 flex flex-wrap items-center justify-center gap-2.5">
                        <div className="flex flex-wrap items-center justify-center gap-1.5">
                          {availableSeasons.map((s) => {
                            const isSelectedSeason = activeSeason === s;
                            return (
                              <button
                                key={s}
                                type="button"
                                onMouseEnter={playNavHover}
                                onClick={() => handleSelectSeason(s, false)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                                  isSelectedSeason
                                    ? 'bg-[#f59e0b] text-slate-950 border-[#fde68a] shadow-[0_0_14px_rgba(245,158,11,0.45)]'
                                    : 'bg-white/[0.06] hover:bg-white/[0.14] text-slate-200 border-white/10'
                                }`}
                              >
                                {t.season} {s}
                              </button>
                            );
                          })}
                        </div>

                        <label className="flex items-center gap-2">
                          <span className="sr-only">{t.chooseEpisode}</span>
                          <select
                            value={activeItem.id}
                            onChange={(e) => {
                              playActionClick();
                              setSelectedId(e.target.value);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-white/[0.08] border border-white/15 text-sm font-semibold text-white focus:outline-none focus:border-[#06b6d4] max-w-[260px] cursor-pointer"
                          >
                            {episodesInActiveSeason.map((ep) => (
                              <option key={ep.id} value={ep.id} className="bg-[#12121f] text-white">
                                Ep. {String(ep.episode ?? 1).padStart(2, '0')}
                                {ep.episodeTitle ? ` — ${ep.episodeTitle}` : ''}
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>
                    )}
                  </div>
                </div>
              ) : isDirectVideoUrl(activeItem.embedUrl) ? (
                <>
                  <video
                    key={`${activeItem.embedUrl}-${playerReloadNonce}`}
                    src={activeItem.embedUrl}
                    controls
                    autoPlay
                    onLoadStart={() => {
                      setPlayerMediaStatus('loading');
                      setPlayerMediaError(null);
                    }}
                    onWaiting={() => setPlayerMediaStatus('loading')}
                    onCanPlay={(e) => {
                      setPlayerMediaError(null);
                      setPlayerMediaStatus(e.currentTarget.paused ? 'paused' : 'playing');
                    }}
                    onPlaying={() => {
                      setPlayerMediaError(null);
                      setPlayerMediaStatus('playing');
                    }}
                    onPause={(e) => {
                      if (!e.currentTarget.error) {
                        setPlayerMediaStatus('paused');
                      }
                    }}
                    onError={(e) => {
                      const err = e.currentTarget.error;
                      const codeLabel =
                        err?.code === 1
                          ? 'MEDIA_ERR_ABORTED (cód. 1)'
                          : err?.code === 2
                            ? 'MEDIA_ERR_NETWORK (cód. 2)'
                            : err?.code === 3
                              ? 'MEDIA_ERR_DECODE (cód. 3)'
                              : err?.code === 4
                                ? 'MEDIA_ERR_SRC_NOT_SUPPORTED (cód. 4)'
                                : 'Erro no elemento <video>';
                      setPlayerMediaStatus('error');
                      setPlayerMediaError(
                        err?.message ? `${codeLabel} — ${err.message}` : codeLabel
                      );
                    }}
                    onEnded={() => {
                      if (hasNextEpisode) {
                        playActionClick();
                        handleStepEpisode(1);
                      }
                    }}
                    className="w-full h-full bg-black object-contain"
                  />
                </>
              ) : (
                <iframe
                  key={`${activeItem.embedUrl}-${playerReloadNonce}`}
                  src={activeItem.embedUrl}
                  title={activeItem.title}
                  allow="autoplay; fullscreen; picture-in-picture"
                  allowFullScreen
                  onLoad={() => {
                    setPlayerMediaError(null);
                    setPlayerMediaStatus('ready');
                  }}
                  onError={() => {
                    setPlayerMediaStatus('error');
                    setPlayerMediaError('Falha ao carregar o player <iframe>.');
                  }}
                  className="w-full h-full border-0 bg-black"
                />
              )
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center gap-4 p-8 text-center">
                <Clapperboard className="w-12 h-12 text-slate-500" />
                <p className="text-lg text-slate-300">{t.emptyTitle}</p>
                <button
                  type="button"
                  onMouseEnter={playNavHover}
                  onClick={() => {
                    playModalOpen();
                    onOpenAdmin();
                  }}
                  className="px-5 py-3 rounded-xl bg-[#8b5cf6] text-white text-base font-semibold hover:bg-[#7c3aed] transition-colors cursor-pointer"
                >
                  {t.emptyBtn}
                </button>
              </div>
            )}

            {/* Status do player apenas durante carregamento ou erro */}
            {activeItem &&
              !isSamplePlaceholder &&
              isPlayerStarted &&
              (playerMediaStatus === 'loading' || playerMediaStatus === 'error') && (
                <>
                  <div className="pointer-events-none absolute top-3 left-3 z-20 flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/80 border border-white/15 backdrop-blur-md text-xs font-mono-tabular">
                    {playerMediaStatus === 'loading' ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 text-[#06b6d4] animate-spin" />
                        <span className="text-sky-200">
                          {isDirectVideoUrl(activeItem.embedUrl)
                            ? 'Carregando <video>...'
                            : 'Carregando <iframe>...'}
                        </span>
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                        <span className="text-rose-200">
                          {playerMediaError || 'Erro no player'}
                        </span>
                      </>
                    )}
                  </div>

                  {playerMediaStatus === 'error' && (
                    <div className="absolute inset-0 z-10 bg-[#090910]/90 backdrop-blur-sm flex items-center justify-center p-6">
                      <div className="max-w-md w-full tv-glass-elevated rounded-2xl p-5 border border-rose-500/40 flex flex-col items-center text-center gap-3">
                        <AlertTriangle className="w-8 h-8 text-rose-400" />
                        <p className="text-sm font-mono-tabular text-rose-200">
                          {playerMediaError || 'Erro ao carregar o player.'}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            playActionClick();
                            setPlayerReloadNonce((n) => n + 1);
                          }}
                          className="px-4 py-2 rounded-xl bg-[#8b5cf6] hover:bg-[#7c3aed] text-white text-sm font-bold flex items-center gap-2 cursor-pointer"
                        >
                          <RefreshCw className="w-4 h-4" />
                          <span>Recarregar Player</span>
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}

            {/* Botões de Controle do Player */}
            <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
              {activeItem && !isSamplePlaceholder && isPlayerStarted && nextEpisodeItem && (
                <button
                  type="button"
                  onMouseEnter={playNavHover}
                  onClick={() => {
                    playDpadStep('next');
                    handleStepEpisode(1);
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#8b5cf6]/90 hover:bg-[#7c3aed] border border-white/25 text-sm font-bold text-white shadow-lg transition-all cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>
                    {t.nextEpisodeBtn} ({nextEpisodeItem.episode ?? currentEpisodeIndex + 2})
                  </span>
                </button>
              )}

              {activeItem && !isSamplePlaceholder && isPlayerStarted && (
                <button
                  type="button"
                  onMouseEnter={playNavHover}
                  onClick={() => {
                    playBackAction();
                    setIsPlayerStarted(false);
                  }}
                  className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-black/80 hover:bg-black border border-white/15 text-sm font-semibold text-white transition-all cursor-pointer"
                >
                  <span>{t.backToCover}</span>
                </button>
              )}

              <button
                type="button"
                onMouseEnter={playNavHover}
                onClick={() => {
                  playActionClick();
                  setIsExpanded((prev) => !prev);
                }}
                aria-label={isExpanded ? t.showCatalog : t.expandPlayer}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-black/80 hover:bg-black border border-white/15 text-sm font-semibold text-white transition-all cursor-pointer"
              >
                {isExpanded ? (
                  <>
                    <Minimize2 className="w-4 h-4 text-[#06b6d4]" />
                    <span>{t.showCatalog}</span>
                  </>
                ) : (
                  <>
                    <Maximize2 className="w-4 h-4 text-[#06b6d4]" />
                    <span>{t.expandPlayer}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Barra de Sequência de Episódios & Info */}
          {activeItem && (
            <div className="tv-glass rounded-2xl px-5 py-3 flex flex-col gap-2.5 shrink-0">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2.5 text-sm text-slate-400">
                    <span className="font-semibold text-[#06b6d4]">
                      {t.categories[activeItem.category]}
                    </span>
                    {activeItem.year && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{activeItem.year}</span>
                      </>
                    )}
                  </div>
                  <h3 className="font-display text-xl font-bold text-white break-words leading-snug">
                    {activeItem.title}
                  </h3>
                </div>

                {(activeItem.category === 'Série' || activeItem.category === 'Anime') &&
                  seriesEpisodes.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <label className="flex items-center gap-2 text-sm text-slate-300">
                        <span className="sr-only">{t.chooseSeason}</span>
                        <select
                          value={activeSeason}
                          onChange={(e) =>
                            handleSelectSeason(Number(e.target.value), isPlayerStarted)
                          }
                          className="px-3 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-sm sm:text-base font-semibold text-white focus:outline-none focus:border-[#8b5cf6] cursor-pointer"
                        >
                          {availableSeasons.map((s) => (
                            <option key={s} value={s} className="bg-[#12121f] text-white">
                              {t.season} {s}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="flex items-center gap-2 text-sm text-slate-300">
                        <span className="sr-only">{t.chooseEpisode}</span>
                        <select
                          value={activeItem.id}
                          onChange={(e) => {
                            const chosen = episodesInActiveSeason.find(
                              (ep) => ep.id === e.target.value
                            );
                            playPlayStart();
                            setSelectedId(e.target.value);
                            if (chosen && onSyncVideo && isDirectVideoUrl(chosen.embedUrl)) {
                              onSyncVideo(chosen.embedUrl);
                              return;
                            }
                            setIsPlayerStarted(true);
                          }}
                          className="px-3 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-sm sm:text-base font-semibold text-white focus:outline-none focus:border-[#8b5cf6] max-w-[230px] cursor-pointer"
                        >
                          {episodesInActiveSeason.map((ep) => {
                            const epLabel = driveEpisodeNames[ep.id] || ep.episodeTitle;
                            return (
                              <option key={ep.id} value={ep.id} className="bg-[#12121f] text-white">
                                Ep. {String(ep.episode ?? 1).padStart(2, '0')}
                                {epLabel ? ` — ${epLabel}` : ''}
                              </option>
                            );
                          })}
                        </select>
                      </label>

                      {seriesEpisodes.length > 1 && !isDirectVideoUrl(activeItem.embedUrl) && (
                        <button
                          type="button"
                          onMouseEnter={playNavHover}
                          onClick={cycleAutoNext}
                          className={`px-3 py-2 rounded-xl border text-sm font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                            autoNextMinutes > 0
                              ? 'bg-[#06b6d4]/20 border-[#06b6d4]/50 text-[#67e8f9]'
                              : 'bg-white/[0.06] border-white/15 text-slate-300 hover:text-white'
                          }`}
                        >
                          <Timer className="w-4 h-4" />
                          <span>
                            {autoNextMinutes === 0
                              ? t.autoNextOff
                              : autoNextMinutes === 22
                                ? t.autoNext22
                                : t.autoNext45}
                          </span>
                          {isPlayerStarted && autoNextMinutes > 0 && hasNextEpisode && (
                            <span className="font-mono-tabular text-xs text-white/90 ml-1">
                              ({t.autoCountdown} {formatCountdown(secondsRemaining)})
                            </span>
                          )}
                        </button>
                      )}

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={currentEpisodeIndex <= 0}
                          onClick={() => {
                            playDpadStep('prev');
                            handleStepEpisode(-1);
                          }}
                          aria-label={t.prevEpisode}
                          className="p-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] disabled:opacity-35 disabled:cursor-not-allowed border border-white/10 text-white transition-colors cursor-pointer"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button
                          type="button"
                          disabled={!hasNextEpisode}
                          onClick={() => {
                            playDpadStep('next');
                            handleStepEpisode(1);
                          }}
                          aria-label={t.nextEpisode}
                          className="p-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] disabled:opacity-35 disabled:cursor-not-allowed border border-white/10 text-white transition-colors cursor-pointer"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  )}
              </div>
            </div>
          )}
        </div>

        {/* Lista de Catálogo / Seletor de Temporadas e Episódios */}
        {!isExpanded && (
          <div className="col-span-12 lg:col-span-5 xl:col-span-4 flex flex-col min-h-0 tv-glass rounded-2xl p-4">
            {isActiveEpisodic && seriesEpisodes.length > 0 && (
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-white/[0.04] border border-white/10 mb-3 shrink-0">
                <button
                  type="button"
                  onMouseEnter={playNavHover}
                  onClick={() => {
                    playActionClick();
                    setRightPanelMode('catalog');
                  }}
                  className={`tv-tab-btn flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-sm font-bold cursor-pointer ${
                    rightPanelMode === 'catalog'
                      ? 'bg-[#8b5cf6] text-white shadow-[0_0_18px_rgba(139,92,246,0.45)]'
                      : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
                  }`}
                >
                  <Film className="w-4 h-4" />
                  <span>
                    {t.backToCatalog} ({displayCards.length})
                  </span>
                </button>
                <button
                  type="button"
                  onMouseEnter={playNavHover}
                  onClick={() => {
                    playActionClick();
                    setRightPanelMode('episodes');
                  }}
                  className={`tv-tab-btn flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-sm font-bold cursor-pointer ${
                    rightPanelMode === 'episodes'
                      ? 'bg-[#06b6d4] text-slate-950 shadow-[0_0_18px_rgba(6,182,212,0.45)]'
                      : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
                  }`}
                >
                  <Layers className="w-4 h-4" />
                  <span className="truncate">{t.seasonsAndEpisodes}</span>
                </button>
              </div>
            )}

            {rightPanelMode === 'episodes' && isActiveEpisodic && activeItem ? (
              <div key="episodes-panel" className="flex-1 min-h-0 flex flex-col tv-panel-enter">
                <div className="pb-3 mb-3 border-b border-white/10 shrink-0 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onMouseEnter={playNavHover}
                      onClick={() => {
                        playBackAction();
                        setRightPanelMode('catalog');
                      }}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-semibold text-slate-200 cursor-pointer shrink-0"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>{t.backToCatalog}</span>
                    </button>

                    <span className="text-xs font-mono-tabular text-[#06b6d4] font-semibold">
                      {availableSeasons.length}{' '}
                      {availableSeasons.length === 1 ? t.seasonSingular : t.seasonsPlural} ·{' '}
                      {seriesEpisodes.length}{' '}
                      {seriesEpisodes.length === 1 ? t.epShort : t.epsShort}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-bold text-white truncate">
                      {activeItem.title}
                    </h3>
                    {onOpenAdminWithSeries && (
                      <button
                        type="button"
                        onMouseEnter={playNavHover}
                        onClick={() => {
                          playModalOpen();
                          onOpenAdminWithSeries({
                            title: activeItem.title,
                            category: activeItem.category,
                            coverUrl: activeItem.coverUrl,
                            year: activeItem.year,
                            season: browsingSeason,
                            mode: 'form',
                          });
                        }}
                        className="px-2.5 py-1 rounded-lg bg-[#8b5cf6]/25 hover:bg-[#8b5cf6]/45 border border-[#8b5cf6]/50 text-xs font-bold text-white flex items-center gap-1 shrink-0 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{t.addEpisodeShortcut}</span>
                      </button>
                    )}
                  </div>

                  {/* Seletor de Temporada (Season Tabs) */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    {availableSeasons.map((seasonNum) => {
                      const isSelectedSeason = browsingSeason === seasonNum;
                      const countInSeason = seriesEpisodes.filter(
                        (ep) => (ep.season ?? 1) === seasonNum
                      ).length;

                      return (
                        <button
                          key={seasonNum}
                          type="button"
                          onMouseEnter={playNavHover}
                          onClick={() => {
                            playDpadStep('next');
                            setBrowsingSeason(seasonNum);
                          }}
                          className={`tv-tab-btn px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                            isSelectedSeason
                              ? 'bg-[#f59e0b] text-slate-950 border-[#fde68a] shadow-[0_0_16px_rgba(245,158,11,0.45)]'
                              : 'bg-white/[0.05] hover:bg-white/[0.12] border-white/10 text-slate-200'
                          }`}
                        >
                          <span>
                            {t.season} {seasonNum}
                          </span>
                          <span
                            className={`font-mono-tabular px-1.5 py-0.5 rounded-md text-[11px] ${
                              isSelectedSeason
                                ? 'bg-black/20 text-slate-950'
                                : 'bg-white/10 text-slate-300'
                            }`}
                          >
                            {countInSeason}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Lista de Episódios Específicos da Temporada Selecionada */}
                <div
                  key={`season-${browsingSeason}`}
                  className="flex-1 min-h-0 overflow-y-auto tv-scroll pr-1 space-y-2.5 tv-panel-enter"
                >
                  {episodesInBrowsingSeason.length === 0 ? (
                    <p className="text-sm text-slate-400 text-center py-8">
                      {t.noEpisodesInSeason}
                    </p>
                  ) : (
                    episodesInBrowsingSeason.map((ep, idx) => {
                      const isCurrentEp = activeItem.id === ep.id;
                      const epNumber = ep.episode ?? idx + 1;

                      return (
                        <button
                          key={ep.id}
                          type="button"
                          onMouseEnter={playNavHover}
                          onClick={() => {
                            playPlayStart();
                            setSelectedId(ep.id);
                            if (onSyncVideo && isDirectVideoUrl(ep.embedUrl)) {
                              onSyncVideo(ep.embedUrl);
                              return;
                            }
                            setIsPlayerStarted(true);
                          }}
                          className={`tv-tile group w-full text-left p-3 rounded-xl border transition-all cursor-pointer flex items-start gap-3 ${
                            isCurrentEp
                              ? 'bg-[#8b5cf6]/25 border-[#8b5cf6] shadow-[0_0_20px_rgba(139,92,246,0.28)]'
                              : 'bg-white/[0.03] hover:bg-white/[0.08] border-white/10'
                          }`}
                        >
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border transition-transform duration-200 group-hover:scale-105 ${
                              isCurrentEp && isPlayerStarted
                                ? 'bg-[#06b6d4] text-slate-950 border-white/60 shadow-[0_0_16px_rgba(6,182,212,0.5)]'
                                : isCurrentEp
                                  ? 'bg-[#8b5cf6] text-white border-[#c4b5fd]'
                                  : 'bg-white/[0.07] text-slate-200 border-white/15 group-hover:bg-[#8b5cf6] group-hover:text-white'
                            }`}
                          >
                            <Play className="w-4 h-4 fill-current translate-x-0.5" />
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-mono-tabular font-bold text-[#06b6d4]">
                                T{String(ep.season ?? 1).padStart(2, '0')} · Ep.{' '}
                                {String(epNumber).padStart(2, '0')}
                              </span>
                              {isCurrentEp && (
                                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#8b5cf6]/35 text-white border border-[#c4b5fd]/40">
                                  {isPlayerStarted ? t.watchingNow : t.watch}
                                </span>
                              )}
                            </div>

                            <h4 className="font-display text-sm sm:text-base font-bold text-white leading-snug mt-0.5">
                              {driveEpisodeNames[ep.id] || ep.episodeTitle || `${t.episode} ${epNumber}`}
                            </h4>

                            {ep.synopsis && (
                              <p className="text-xs text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                                {ep.synopsis}
                              </p>
                            )}
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            ) : (
              <div key="catalog-panel" className="flex-1 min-h-0 flex flex-col tv-panel-enter">
                <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-white/10 shrink-0">
                  <h3 className="font-display text-xl font-bold text-white">
                    {t.catalogTitle} ({displayCards.length})
                  </h3>
                  <span className="text-sm text-slate-400">{t.clickToWatch}</span>
                </div>

                {displayCards.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center p-6 gap-3">
                    <Film className="w-10 h-10 text-slate-500" />
                    <p className="text-base text-slate-300">
                      {t.noResults} &ldquo;{searchQuery}&rdquo;.
                    </p>
                  </div>
                ) : (
                  <div
                    key={`catalog-${filter}`}
                    className="flex-1 min-h-0 overflow-y-auto tv-scroll pr-1 space-y-3 tv-panel-enter"
                  >
                    {displayCards.map(({ item, firstEpisodeId, episodeCount, seasonCount }) => {
                      const isSameSeries =
                        (item.category === 'Série' || item.category === 'Anime') &&
                        activeItem?.category === item.category &&
                        activeItem?.title.trim().toLowerCase() ===
                          item.title.trim().toLowerCase();

                      const isSelected = activeItem?.id === item.id || isSameSeries;

                      const CategoryIcon =
                        item.category === 'Filme'
                          ? Film
                          : item.category === 'Série'
                            ? Tv
                            : Sparkles;

                      const isCardEpisodic =
                        item.category === 'Série' || item.category === 'Anime';

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onMouseEnter={playNavHover}
                          onClick={() => {
                            if (isCardEpisodic) {
                              playActionClick();
                              if (!isSameSeries) {
                                setSelectedId(firstEpisodeId);
                                setIsPlayerStarted(false);
                              }
                              setRightPanelMode('episodes');
                            } else {
                              playPlayStart();
                              setSelectedId(firstEpisodeId);
                              setIsPlayerStarted(true);
                            }
                          }}
                          className={`tv-tile group w-full text-left flex items-stretch gap-3.5 p-3 rounded-xl border cursor-pointer ${
                            isSelected
                              ? 'bg-[#8b5cf6]/20 border-[#8b5cf6] shadow-[0_0_24px_rgba(139,92,246,0.22)]'
                              : 'bg-white/[0.03] hover:bg-white/[0.07] border-white/10'
                          }`}
                        >
                          <div className="w-20 h-28 rounded-lg overflow-hidden shrink-0 bg-gradient-to-br from-[#1a1830] to-[#0f172a] border border-white/10 flex items-center justify-center relative">
                            {item.coverUrl ? (
                              <img
                                src={item.coverUrl}
                                alt={item.title}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                }}
                              />
                            ) : (
                              <CategoryIcon className="w-7 h-7 text-[#8b5cf6]" />
                            )}

                            {/* Botão Play visível em todas as capas */}
                            <div className="absolute inset-0 bg-black/35 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                              <div
                                className={`w-10 h-10 rounded-full flex items-center justify-center border shadow-lg transition-transform duration-200 group-hover:scale-110 ${
                                  isSelected && isPlayerStarted
                                    ? 'bg-[#06b6d4] text-slate-950 border-white/60'
                                    : 'bg-[#8b5cf6]/90 text-white border-white/40'
                                }`}
                              >
                                <Play className="w-4 h-4 fill-current translate-x-0.5" />
                              </div>
                            </div>
                          </div>

                          <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                            <div>
                              <div className="flex flex-wrap items-center gap-1.5 text-sm text-slate-400">
                                <span
                                  className={
                                    item.category === 'Anime'
                                      ? 'text-[#f59e0b] font-semibold'
                                      : item.category === 'Série'
                                        ? 'text-[#06b6d4] font-semibold'
                                        : 'text-[#8b5cf6] font-semibold'
                                  }
                                >
                                  {t.categories[item.category]}
                                </span>
                                {item.year && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-mono-tabular">{item.year}</span>
                                  </>
                                )}
                                {isCardEpisodic && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-mono-tabular">
                                      {seasonCount}{' '}
                                      {seasonCount === 1 ? t.seasonSingular : t.seasonsPlural} ·{' '}
                                      {episodeCount}{' '}
                                      {episodeCount === 1 ? t.epShort : t.epsShort}
                                    </span>
                                  </>
                                )}
                              </div>

                              <h4 className="font-display text-lg font-bold text-white truncate mt-0.5">
                                {item.title}
                              </h4>

                              {item.synopsis && (
                                <p className="text-sm text-slate-400 line-clamp-2 mt-1 leading-snug">
                                  {item.synopsis}
                                </p>
                              )}
                            </div>

                            <div className="flex items-center justify-between gap-2 mt-2">
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#8b5cf6]/25 border border-[#8b5cf6]/45 text-sm font-semibold text-white">
                                {isCardEpisodic ? (
                                  <>
                                    <Layers className="w-3.5 h-3.5 text-[#06b6d4]" />
                                    <span>
                                      {isSelected && isPlayerStarted
                                        ? t.watchingNow
                                        : t.seasonsAndEpisodes}
                                    </span>
                                  </>
                                ) : (
                                  <>
                                    <Play className="w-3.5 h-3.5 text-[#06b6d4] fill-current" />
                                    <span>
                                      {isSelected && isPlayerStarted ? t.watchingNow : t.watch}
                                    </span>
                                  </>
                                )}
                              </span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}


