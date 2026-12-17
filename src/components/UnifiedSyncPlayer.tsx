import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Film,
  Gamepad2,
  Globe,
  Home,
  Loader2,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Youtube,
} from 'lucide-react';
import type { Translations } from '../i18n/translations';
import type { EpisodeFeedItem } from '../types/tv';
import {
  extractDriveFileIdFromMediaUrl,
  fetchDriveFileName,
  getCachedDriveFileName,
  loadEpisodesFeed,
} from '../utils/driveMetadata';
import { extractYouTubeVideoId } from '../utils/mediaLinks';
import type { TvSyncMode, TvSyncPatch, TvSyncRow } from '../utils/supabaseTvSync';
import {
  playActionClick,
  playBackAction,
  playDpadStep,
  playNavHover,
  playPlayStart,
} from '../utils/tvSounds';
import { loadYouTubeIframeApi, type YTPlayerInstance } from '../utils/youtubePlayerApi';

interface UnifiedSyncPlayerProps {
  tvState: TvSyncRow;
  activeMode: Exclude<TvSyncMode, 'home'>;
  onSyncPatch: (patch: TvSyncPatch) => Promise<void> | void;
  onActivateExternal: (url: string) => Promise<void> | void;
  onReturnHome: () => Promise<void> | void;
  t: Translations['syncPlayer'];
}

function formatVideoClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function UnifiedSyncPlayer({
  tvState,
  activeMode,
  onSyncPatch,
  onActivateExternal,
  onReturnHome,
  t,
}: UnifiedSyncPlayerProps) {
  const mediaUrl = tvState.media_url?.trim() ?? '';
  const remotePlaying = Boolean(tvState.is_playing);
  const remoteTime = typeof tvState.video_time === 'number' ? tvState.video_time : 0;
  const hasLslPrim = Boolean(tvState.lsl_http_url?.trim());

  const [urlInput, setUrlInput] = useState(mediaUrl);
  const [gameReloadNonce, setGameReloadNonce] = useState(0);
  const [videoReloadNonce, setVideoReloadNonce] = useState(0);
  const [episodesList, setEpisodesList] = useState<EpisodeFeedItem[]>([]);
  const [resolvedVideoTitle, setResolvedVideoTitle] = useState<string>('');
  const [videoPlayerStatus, setVideoPlayerStatus] = useState<
    'loading' | 'playing' | 'paused' | 'ended' | 'error'
  >('loading');
  const [videoErrorDetail, setVideoErrorDetail] = useState<string | null>(null);
  const [gameFrameStatus, setGameFrameStatus] = useState<'loading' | 'loaded' | 'error'>(
    'loading'
  );

  useEffect(() => {
    setUrlInput(mediaUrl);
  }, [mediaUrl, activeMode]);

  useEffect(() => {
    if (activeMode === 'video') {
      setVideoPlayerStatus(mediaUrl ? 'loading' : 'error');
      setVideoErrorDetail(mediaUrl ? null : 'Nenhuma URL de vídeo informada.');
    } else if (activeMode === 'game') {
      setGameFrameStatus('loading');
    }
  }, [activeMode, mediaUrl, videoReloadNonce, gameReloadNonce]);

  useEffect(() => {
    if (activeMode !== 'video') {
      setResolvedVideoTitle('');
      return;
    }

    let cancelled = false;
    void loadEpisodesFeed()
      .then((list) => {
        if (!cancelled) setEpisodesList(list);
      })
      .catch(() => {});

    const driveId = extractDriveFileIdFromMediaUrl(mediaUrl);
    if (!driveId) {
      setResolvedVideoTitle('');
      return () => {
        cancelled = true;
      };
    }

    const cached = getCachedDriveFileName(driveId);
    if (cached) {
      setResolvedVideoTitle(cached);
    } else {
      setResolvedVideoTitle('');
      void fetchDriveFileName(driveId).then((name) => {
        if (!cancelled && name) {
          setResolvedVideoTitle(name);
        }
      });
    }

    return () => {
      cancelled = true;
    };
  }, [activeMode, mediaUrl]);

  const matchedEpisode = useMemo(() => {
    if (activeMode !== 'video' || episodesList.length === 0) return null;
    const driveId = extractDriveFileIdFromMediaUrl(mediaUrl);
    return (
      episodesList.find(
        (ep) => ep.url === mediaUrl || (driveId !== null && ep.id === driveId)
      ) ?? null
    );
  }, [activeMode, episodesList, mediaUrl]);

  const activeSeriesEpisodes = useMemo(() => {
    if (!matchedEpisode) return episodesList;
    const targetSeries = matchedEpisode.series?.trim().toLowerCase() ?? '';
    return episodesList.filter(
      (ep) => (ep.series?.trim().toLowerCase() ?? '') === targetSeries
    );
  }, [episodesList, matchedEpisode]);

  const currentEpisodeIndex = useMemo(() => {
    if (!matchedEpisode || activeSeriesEpisodes.length === 0) return -1;
    const driveId = extractDriveFileIdFromMediaUrl(mediaUrl);
    return activeSeriesEpisodes.findIndex(
      (ep) => ep.url === mediaUrl || (driveId !== null && ep.id === driveId)
    );
  }, [activeSeriesEpisodes, matchedEpisode, mediaUrl]);

  const prevEpisode =
    currentEpisodeIndex > 0 ? activeSeriesEpisodes[currentEpisodeIndex - 1] : null;
  const nextEpisode =
    currentEpisodeIndex >= 0 && currentEpisodeIndex < activeSeriesEpisodes.length - 1
      ? activeSeriesEpisodes[currentEpisodeIndex + 1]
      : null;

  // ========== YOUTUBE IFRAME PLAYER API SYNC ==========
  const ytContainerRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<YTPlayerInstance | null>(null);
  const ytReadyRef = useRef(false);
  const loadedYtVideoIdRef = useRef<string>('');
  const remoteYtLockUntilRef = useRef(0);
  const lastRemoteYtStateRef = useRef({ isPlaying: remotePlaying, videoTime: remoteTime });

  const youtubeVideoId = useMemo(
    () => (activeMode === 'youtube' ? extractYouTubeVideoId(mediaUrl) : null),
    [activeMode, mediaUrl]
  );

  const latestSyncRefs = useRef({
    mediaUrl,
    remotePlaying,
    remoteTime,
    onSyncPatch,
  });
  latestSyncRefs.current = { mediaUrl, remotePlaying, remoteTime, onSyncPatch };

  useEffect(() => {
    if (activeMode !== 'youtube' || !youtubeVideoId) {
      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy();
        } catch {
          // Ignora falha ao destruir player
        }
        ytPlayerRef.current = null;
      }
      ytReadyRef.current = false;
      loadedYtVideoIdRef.current = '';
      return;
    }

    let cancelled = false;

    const initPlayer = async () => {
      try {
        const YT = await loadYouTubeIframeApi();
        if (cancelled || !ytContainerRef.current) return;

        if (ytPlayerRef.current) {
          return;
        }

        const initialVideoId = youtubeVideoId;
        const initialPlaying = latestSyncRefs.current.remotePlaying;
        const initialTime = latestSyncRefs.current.remoteTime;

        remoteYtLockUntilRef.current = Date.now() + 1500;
        loadedYtVideoIdRef.current = initialVideoId;
        lastRemoteYtStateRef.current = {
          isPlaying: initialPlaying,
          videoTime: initialTime,
        };

        ytPlayerRef.current = new YT.Player(ytContainerRef.current, {
          width: '100%',
          height: '100%',
          videoId: initialVideoId,
          playerVars: {
            autoplay: initialPlaying ? 1 : 0,
            start: Math.floor(Math.max(0, initialTime)),
            rel: 0,
            modestbranding: 1,
            playsinline: 1,
            enablejsapi: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: (event) => {
              if (cancelled) return;
              ytReadyRef.current = true;
              const { remotePlaying: shouldPlay, remoteTime: targetSec } =
                latestSyncRefs.current;
              remoteYtLockUntilRef.current = Date.now() + 1400;
              if (targetSec > 1) {
                event.target.seekTo(targetSec, true);
              }
              if (shouldPlay) {
                event.target.playVideo();
              } else {
                event.target.pauseVideo();
              }
            },
            onStateChange: (event) => {
              if (cancelled) return;
              const stateCode = event.data;
              if (stateCode !== YT.PlayerState.PLAYING && stateCode !== YT.PlayerState.PAUSED) {
                return;
              }

              // Evita loop infinito quando a alteração veio do Supabase Realtime
              if (Date.now() < remoteYtLockUntilRef.current) {
                return;
              }

              const nowPlaying = stateCode === YT.PlayerState.PLAYING;
              const nowTime = Number((event.target.getCurrentTime?.() ?? 0).toFixed(2));
              const prev = lastRemoteYtStateRef.current;

              if (
                nowPlaying === prev.isPlaying &&
                Math.abs(nowTime - prev.videoTime) < 2.2
              ) {
                return;
              }

              lastRemoteYtStateRef.current = { isPlaying: nowPlaying, videoTime: nowTime };
              void latestSyncRefs.current.onSyncPatch({
                mode: 'youtube',
                media_url: latestSyncRefs.current.mediaUrl,
                is_playing: nowPlaying,
                video_time: nowTime,
              });
            },
          },
        });
      } catch {
        // Falha silenciosa caso API do YouTube esteja bloqueada
      }
    };

    void initPlayer();

    return () => {
      cancelled = true;
    };
  }, [activeMode, youtubeVideoId]);

  useEffect(() => {
    return () => {
      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy();
        } catch {
          // Ignora
        }
        ytPlayerRef.current = null;
      }
    };
  }, []);

  // Aplica atualizações remotas do Supabase no YouTube Player existente sem loop
  useEffect(() => {
    if (activeMode !== 'youtube' || !youtubeVideoId) return;
    const player = ytPlayerRef.current;
    if (!player || !ytReadyRef.current) return;

    remoteYtLockUntilRef.current = Date.now() + 1400;
    lastRemoteYtStateRef.current = {
      isPlaying: remotePlaying,
      videoTime: remoteTime,
    };

    if (loadedYtVideoIdRef.current !== youtubeVideoId) {
      loadedYtVideoIdRef.current = youtubeVideoId;
      if (remotePlaying) {
        player.loadVideoById(youtubeVideoId, remoteTime);
      } else {
        player.cueVideoById(youtubeVideoId, remoteTime);
      }
      return;
    }

    const currentSec = player.getCurrentTime?.() ?? 0;
    if (Math.abs(currentSec - remoteTime) > 1.8) {
      player.seekTo(remoteTime, true);
    }

    const ytState = player.getPlayerState?.();
    if (remotePlaying && ytState !== 1 && ytState !== 3) {
      player.playVideo();
    } else if (!remotePlaying && ytState === 1) {
      player.pauseVideo();
    }
  }, [activeMode, youtubeVideoId, remotePlaying, remoteTime, tvState.updated_at]);

  // ========== HTML5 <video> SYNC ==========
  const htmlVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteHtmlLockUntilRef = useRef(0);
  const lastRemoteHtmlStateRef = useRef({
    mediaUrl: '',
    isPlaying: remotePlaying,
    videoTime: remoteTime,
  });

  useEffect(() => {
    if (activeMode !== 'video') return;
    const videoEl = htmlVideoRef.current;
    if (!videoEl) return;

    remoteHtmlLockUntilRef.current = Date.now() + 1400;
    lastRemoteHtmlStateRef.current = {
      mediaUrl,
      isPlaying: remotePlaying,
      videoTime: remoteTime,
    };

    if (videoEl.readyState >= 1 && Math.abs(videoEl.currentTime - remoteTime) > 1.5) {
      try {
        videoEl.currentTime = remoteTime;
      } catch {
        // Ignora antes dos metadados carregarem
      }
    }

    if (remotePlaying && videoEl.paused) {
      void videoEl.play().catch(() => {});
    } else if (!remotePlaying && !videoEl.paused) {
      videoEl.pause();
    }
  }, [activeMode, mediaUrl, remotePlaying, remoteTime, tvState.updated_at]);

  // ========== CONTROLES MANUAIS ==========
  const handleManualPlay = () => {
    playPlayStart();
    if (activeMode === 'youtube' && ytPlayerRef.current && ytReadyRef.current) {
      const current = Number((ytPlayerRef.current.getCurrentTime?.() ?? remoteTime).toFixed(2));
      remoteYtLockUntilRef.current = Date.now() + 1000;
      lastRemoteYtStateRef.current = { isPlaying: true, videoTime: current };
      ytPlayerRef.current.playVideo();
      void onSyncPatch({
        mode: 'youtube',
        media_url: mediaUrl,
        is_playing: true,
        video_time: current,
      });
    } else if (activeMode === 'video' && htmlVideoRef.current) {
      const current = Number(htmlVideoRef.current.currentTime.toFixed(2));
      remoteHtmlLockUntilRef.current = Date.now() + 1100;
      lastRemoteHtmlStateRef.current = {
        mediaUrl,
        isPlaying: true,
        videoTime: current,
      };
      void htmlVideoRef.current.play().catch(() => {});
      void onSyncPatch({
        mode: 'video',
        media_url: mediaUrl,
        is_playing: true,
        video_time: current,
      });
    }
  };

  const handleManualPause = () => {
    playBackAction();
    if (activeMode === 'youtube' && ytPlayerRef.current && ytReadyRef.current) {
      const current = Number((ytPlayerRef.current.getCurrentTime?.() ?? remoteTime).toFixed(2));
      remoteYtLockUntilRef.current = Date.now() + 1000;
      lastRemoteYtStateRef.current = { isPlaying: false, videoTime: current };
      ytPlayerRef.current.pauseVideo();
      void onSyncPatch({
        mode: 'youtube',
        media_url: mediaUrl,
        is_playing: false,
        video_time: current,
      });
    } else if (activeMode === 'video' && htmlVideoRef.current) {
      const current = Number(htmlVideoRef.current.currentTime.toFixed(2));
      remoteHtmlLockUntilRef.current = Date.now() + 1100;
      lastRemoteHtmlStateRef.current = {
        mediaUrl,
        isPlaying: false,
        videoTime: current,
      };
      htmlVideoRef.current.pause();
      void onSyncPatch({
        mode: 'video',
        media_url: mediaUrl,
        is_playing: false,
        video_time: current,
      });
    }
  };

  const handleManualSyncTime = () => {
    playActionClick();
    if (activeMode === 'youtube' && ytPlayerRef.current && ytReadyRef.current) {
      const current = Number((ytPlayerRef.current.getCurrentTime?.() ?? 0).toFixed(2));
      const isNowPlaying = ytPlayerRef.current.getPlayerState?.() === 1;
      lastRemoteYtStateRef.current = { isPlaying: isNowPlaying, videoTime: current };
      void onSyncPatch({
        mode: 'youtube',
        media_url: mediaUrl,
        is_playing: isNowPlaying,
        video_time: current,
      });
    } else if (activeMode === 'video' && htmlVideoRef.current) {
      const current = Number(htmlVideoRef.current.currentTime.toFixed(2));
      void onSyncPatch({
        mode: 'video',
        media_url: mediaUrl,
        is_playing: !htmlVideoRef.current.paused,
        video_time: current,
      });
    }
  };

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = urlInput.trim();
    if (!trimmed) return;

    if (activeMode === 'youtube') {
      const extractedId = extractYouTubeVideoId(trimmed);
      if (!extractedId) return;
      playPlayStart();
      const canonicalUrl = `https://www.youtube.com/watch?v=${extractedId}`;
      void onSyncPatch({
        mode: 'youtube',
        media_url: canonicalUrl,
        is_playing: true,
        video_time: 0,
      });
    } else if (activeMode === 'video') {
      playPlayStart();
      void onSyncPatch({
        mode: 'video',
        media_url: trimmed,
        is_playing: true,
        video_time: 0,
      });
    } else if (activeMode === 'external') {
      playActionClick();
      void onActivateExternal(trimmed);
    }
  };

  const ModeIcon =
    activeMode === 'youtube'
      ? Youtube
      : activeMode === 'video'
        ? Film
        : activeMode === 'game'
          ? Gamepad2
          : Globe;

  return (
    <div className="h-full flex flex-col gap-3 min-h-0">
      {/* Barra superior do Player Unificado */}
      <div className="tv-glass rounded-2xl px-4 py-3 border border-white/15 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onMouseEnter={playNavHover}
            onClick={() => {
              playBackAction();
              void onReturnHome();
            }}
            className="tv-tile px-4 py-2 rounded-xl bg-[#8b5cf6] hover:bg-[#7c3aed] text-white text-sm sm:text-base font-bold flex items-center gap-2 shadow-[0_0_22px_rgba(139,92,246,0.45)] cursor-pointer shrink-0"
          >
            <Home className="w-4 h-4" />
            <span>{t.homeSmartTvBtn}</span>
          </button>

          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-white/[0.08] border border-white/15 flex items-center justify-center text-[#06b6d4] shrink-0">
              <ModeIcon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="font-display text-base sm:text-lg font-bold text-white truncate max-w-[380px]">
                  {activeMode === 'video' && (resolvedVideoTitle || matchedEpisode?.title)
                    ? matchedEpisode?.series
                      ? `${matchedEpisode.series} — ${resolvedVideoTitle || matchedEpisode.title}`
                      : `${resolvedVideoTitle || matchedEpisode?.title}`
                    : t.modeLabels[activeMode]}
                </h2>
                {hasLslPrim && (
                  <span className="hidden sm:inline-flex px-2 py-0.5 rounded-lg bg-[#06b6d4]/20 border border-[#06b6d4]/40 text-[11px] font-bold text-[#67e8f9]">
                    {t.lslSyncedTag}
                  </span>
                )}
              </div>
              {(activeMode === 'youtube' || activeMode === 'video') && (
                <p className="text-xs font-mono-tabular text-slate-300 truncate flex items-center gap-2">
                  <span>
                    {remotePlaying ? '▶ Play' : '⏸ Pause'} · {formatVideoClock(remoteTime)}
                    {activeMode === 'video' && matchedEpisode && resolvedVideoTitle
                      ? ` · ${matchedEpisode.title}`
                      : ''}
                  </span>
                  {activeMode === 'video' && (
                    <span
                      className={`px-2 py-0.5 rounded-md border text-[11px] font-bold ${
                        videoPlayerStatus === 'error'
                          ? 'bg-rose-500/20 border-rose-400/50 text-rose-200'
                          : videoPlayerStatus === 'playing'
                            ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                            : videoPlayerStatus === 'loading'
                              ? 'bg-sky-500/20 border-sky-400/45 text-sky-200'
                              : 'bg-white/10 border-white/15 text-slate-200'
                      }`}
                    >
                      {videoPlayerStatus === 'loading'
                        ? 'Player <video>: Carregando...'
                        : videoPlayerStatus === 'playing'
                          ? 'Player <video>: Tocando'
                          : videoPlayerStatus === 'paused'
                            ? 'Player <video>: Pausado'
                            : videoPlayerStatus === 'ended'
                              ? 'Player <video>: Finalizado'
                              : `Player <video>: Erro`}
                    </span>
                  )}
                </p>
              )}
              {activeMode === 'game' && gameFrameStatus !== 'loaded' && (
                <p
                  className={`text-xs font-mono-tabular ${
                    gameFrameStatus === 'error' ? 'text-rose-300' : 'text-slate-300'
                  }`}
                >
                  {gameFrameStatus === 'loading'
                    ? 'Player <iframe>: Carregando...'
                    : 'Player <iframe>: Erro ao carregar'}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Controles Play / Pause / Sync / Reiniciar */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {activeMode === 'video' && (prevEpisode || nextEpisode) && (
            <div className="flex items-center gap-1.5 mr-1">
              <button
                type="button"
                disabled={!prevEpisode}
                onMouseEnter={playNavHover}
                onClick={() => {
                  if (!prevEpisode) return;
                  playDpadStep('prev');
                  void onSyncPatch({
                    mode: 'video',
                    media_url: prevEpisode.url,
                    is_playing: true,
                    video_time: 0,
                  });
                }}
                aria-label={prevEpisode?.title || 'Episódio anterior'}
                title={prevEpisode?.title}
                className="p-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.16] disabled:opacity-35 disabled:cursor-not-allowed border border-white/15 text-white transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={!nextEpisode}
                onMouseEnter={playNavHover}
                onClick={() => {
                  if (!nextEpisode) return;
                  playDpadStep('next');
                  void onSyncPatch({
                    mode: 'video',
                    media_url: nextEpisode.url,
                    is_playing: true,
                    video_time: 0,
                  });
                }}
                aria-label={nextEpisode?.title || 'Próximo episódio'}
                title={nextEpisode?.title}
                className="p-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.16] disabled:opacity-35 disabled:cursor-not-allowed border border-white/15 text-white transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {(activeMode === 'youtube' || activeMode === 'video') && (
            <>
              <button
                type="button"
                onMouseEnter={playNavHover}
                onClick={handleManualPlay}
                className={`px-3.5 py-2 rounded-xl border text-sm font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                  remotePlaying
                    ? 'bg-emerald-500 text-slate-950 border-emerald-300 shadow-[0_0_18px_rgba(16,185,129,0.45)]'
                    : 'bg-white/[0.08] hover:bg-emerald-500/25 border-white/15 text-white'
                }`}
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{t.playBtn}</span>
              </button>

              <button
                type="button"
                onMouseEnter={playNavHover}
                onClick={handleManualPause}
                className={`px-3.5 py-2 rounded-xl border text-sm font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                  !remotePlaying
                    ? 'bg-amber-400 text-slate-950 border-amber-200 shadow-[0_0_18px_rgba(245,158,11,0.4)]'
                    : 'bg-white/[0.08] hover:bg-amber-500/25 border-white/15 text-white'
                }`}
              >
                <Pause className="w-4 h-4 fill-current" />
                <span>{t.pauseBtn}</span>
              </button>

              <button
                type="button"
                onMouseEnter={playNavHover}
                onClick={handleManualSyncTime}
                className="px-3.5 py-2 rounded-xl bg-white/[0.07] hover:bg-[#06b6d4]/25 border border-white/15 text-sm font-semibold text-white flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <RefreshCw className="w-4 h-4 text-[#06b6d4]" />
                <span className="hidden sm:inline">{t.syncTimeBtn}</span>
              </button>
            </>
          )}

          {activeMode === 'game' && (
            <button
              type="button"
              onMouseEnter={playNavHover}
              onClick={() => {
                playActionClick();
                setGameReloadNonce((n) => n + 1);
              }}
              className="px-3.5 py-2 rounded-xl bg-lime-500/20 hover:bg-lime-500/35 border border-lime-400/45 text-sm font-bold text-lime-200 flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t.reloadGameBtn}</span>
            </button>
          )}
        </div>
      </div>

      {/* Campo de URL para YouTube, Vídeo ou Portal Externo */}
      {(activeMode === 'youtube' || activeMode === 'video' || activeMode === 'external') && (
        <form onSubmit={handleUrlSubmit} className="flex items-center gap-2.5 shrink-0">
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder={
              activeMode === 'youtube'
                ? t.youtubePlaceholder
                : activeMode === 'video'
                  ? t.videoPlaceholder
                  : t.externalPlaceholder
            }
            className="flex-1 px-4 py-2.5 rounded-xl bg-black/55 border border-white/15 text-sm sm:text-base text-white placeholder:text-slate-400 focus:outline-none focus:border-[#06b6d4]"
          />
          <button
            type="submit"
            onMouseEnter={playNavHover}
            className="tv-tile px-5 py-2.5 rounded-xl bg-[#06b6d4] hover:bg-[#0891b2] text-slate-950 font-bold text-sm sm:text-base whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{t.loadAndPlayBtn}</span>
          </button>
        </form>
      )}

      {/* Área Principal do Player Unificado */}
      <div className="flex-1 min-h-[260px] rounded-2xl overflow-hidden bg-black border border-white/15 shadow-[0_0_40px_rgba(0,0,0,0.65)] relative flex items-center justify-center">
        {activeMode === 'youtube' &&
          (youtubeVideoId ? (
            <div ref={ytContainerRef} className="w-full h-full" />
          ) : (
            <div className="p-8 text-center flex flex-col items-center gap-3 max-w-lg">
              <Youtube className="w-14 h-14 text-red-400" />
              <p className="text-base sm:text-lg text-slate-200 font-semibold">
                {t.invalidYoutubeHint}
              </p>
            </div>
          ))}

        {activeMode === 'video' && (
          <>
            <video
              key={`${mediaUrl}-${videoReloadNonce}`}
              ref={htmlVideoRef}
              src={mediaUrl}
              controls
              autoPlay={remotePlaying}
              playsInline
              onLoadStart={() => {
                setVideoPlayerStatus('loading');
                setVideoErrorDetail(null);
              }}
              onWaiting={() => {
                setVideoPlayerStatus('loading');
              }}
              onCanPlay={(e) => {
                setVideoErrorDetail(null);
                setVideoPlayerStatus(e.currentTarget.paused ? 'paused' : 'playing');
              }}
              onLoadedMetadata={(e) => {
                const videoEl = e.currentTarget;
                remoteHtmlLockUntilRef.current = Date.now() + 1400;
                if (Math.abs(videoEl.currentTime - remoteTime) > 1.5) {
                  try {
                    videoEl.currentTime = remoteTime;
                  } catch {
                    // Ignora se ainda não estiver pronto
                  }
                }
                if (remotePlaying && videoEl.paused) {
                  void videoEl.play().catch(() => {});
                } else if (!remotePlaying && !videoEl.paused) {
                  videoEl.pause();
                }
              }}
              onPlaying={() => {
                setVideoErrorDetail(null);
                setVideoPlayerStatus('playing');
              }}
              onEnded={() => {
                setVideoPlayerStatus('ended');
              }}
              onError={(e) => {
                const mediaErr = e.currentTarget.error;
                const code = mediaErr?.code;
                const codeLabel =
                  code === 1
                    ? 'MEDIA_ERR_ABORTED (cód. 1)'
                    : code === 2
                      ? 'MEDIA_ERR_NETWORK (cód. 2)'
                      : code === 3
                        ? 'MEDIA_ERR_DECODE (cód. 3)'
                        : code === 4
                          ? 'MEDIA_ERR_SRC_NOT_SUPPORTED (cód. 4)'
                          : 'Erro desconhecido no elemento <video>';
                const detail = mediaErr?.message
                  ? `${codeLabel} — ${mediaErr.message}`
                  : codeLabel;
                setVideoPlayerStatus('error');
                setVideoErrorDetail(detail);
              }}
              onPlay={(e) => {
                setVideoPlayerStatus('playing');
                if (Date.now() < remoteHtmlLockUntilRef.current) return;
                const current = Number(e.currentTarget.currentTime.toFixed(2));
                const prev = lastRemoteHtmlStateRef.current;
                if (
                  prev.mediaUrl === mediaUrl &&
                  prev.isPlaying === true &&
                  Math.abs(current - prev.videoTime) < 1.8
                ) {
                  return;
                }
                lastRemoteHtmlStateRef.current = { mediaUrl, isPlaying: true, videoTime: current };
                void onSyncPatch({
                  mode: 'video',
                  media_url: mediaUrl,
                  is_playing: true,
                  video_time: current,
                });
              }}
              onPause={(e) => {
                if (!e.currentTarget.error) {
                  setVideoPlayerStatus('paused');
                }
                if (Date.now() < remoteHtmlLockUntilRef.current) return;
                const current = Number(e.currentTarget.currentTime.toFixed(2));
                const prev = lastRemoteHtmlStateRef.current;
                if (
                  prev.mediaUrl === mediaUrl &&
                  prev.isPlaying === false &&
                  Math.abs(current - prev.videoTime) < 1.8
                ) {
                  return;
                }
                lastRemoteHtmlStateRef.current = { mediaUrl, isPlaying: false, videoTime: current };
                void onSyncPatch({
                  mode: 'video',
                  media_url: mediaUrl,
                  is_playing: false,
                  video_time: current,
                });
              }}
              onSeeked={(e) => {
                if (Date.now() < remoteHtmlLockUntilRef.current) return;
                const current = Number(e.currentTarget.currentTime.toFixed(2));
                const nowPlaying = !e.currentTarget.paused;
                const prev = lastRemoteHtmlStateRef.current;
                if (
                  prev.mediaUrl === mediaUrl &&
                  prev.isPlaying === nowPlaying &&
                  Math.abs(current - prev.videoTime) < 1.8
                ) {
                  return;
                }
                lastRemoteHtmlStateRef.current = {
                  mediaUrl,
                  isPlaying: nowPlaying,
                  videoTime: current,
                };
                void onSyncPatch({
                  mode: 'video',
                  media_url: mediaUrl,
                  is_playing: nowPlaying,
                  video_time: current,
                });
              }}
              className="w-full h-full bg-black object-contain"
            />

            {videoPlayerStatus === 'loading' && (
              <div className="pointer-events-none absolute top-3 left-3 z-20 px-3 py-1.5 rounded-xl bg-black/80 border border-sky-400/40 text-xs font-semibold text-sky-200 flex items-center gap-2 backdrop-blur-md">
                <Loader2 className="w-3.5 h-3.5 text-[#38bdf8] animate-spin" />
                <span>Carregando vídeo no player &lt;video&gt;...</span>
              </div>
            )}

            {videoPlayerStatus === 'error' && (
              <div className="absolute inset-0 z-20 bg-[#090910]/92 backdrop-blur-md flex items-center justify-center p-6">
                <div className="max-w-lg w-full tv-glass-elevated rounded-2xl p-6 border border-rose-500/40 flex flex-col items-center text-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-rose-500/20 border border-rose-400/45 flex items-center justify-center text-rose-300">
                    <AlertTriangle className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-display text-lg font-bold text-white">
                      Falha ao reproduzir no elemento &lt;video&gt;
                    </h3>
                    <p className="text-xs sm:text-sm font-mono-tabular text-rose-200">
                      {videoErrorDetail || 'Erro no elemento <video>'}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        playActionClick();
                        setVideoReloadNonce((n) => n + 1);
                      }}
                      className="px-4 py-2 rounded-xl bg-[#38bdf8] hover:bg-[#0ea5e9] text-slate-950 font-bold text-sm flex items-center gap-2 cursor-pointer"
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span>Recarregar &lt;video&gt;</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {activeMode === 'game' && (
          <iframe
            key={`sync-game-${gameReloadNonce}-${mediaUrl}`}
            src={mediaUrl || './re3.html'}
            title={t.modeLabels.game}
            allow="autoplay; fullscreen; gamepad"
            allowFullScreen
            onLoad={() => setGameFrameStatus('loaded')}
            onError={() => setGameFrameStatus('error')}
            className="w-full h-full border-0 bg-[#090910]"
          />
        )}

        {activeMode === 'external' && (
          <div className="w-full h-full flex items-center justify-center p-6 sm:p-10 bg-gradient-to-br from-[#0e172a] via-[#090910] to-[#1a1033]">
            <div className="max-w-2xl w-full tv-glass-elevated rounded-2xl p-6 sm:p-8 border border-[#06b6d4]/40 flex flex-col gap-5 text-center items-center">
              <div className="w-16 h-16 rounded-2xl bg-[#06b6d4]/20 border border-[#06b6d4]/45 flex items-center justify-center text-[#06b6d4]">
                <Globe className="w-8 h-8" />
              </div>

              <div className="space-y-2 w-full">
                <h3 className="font-display text-2xl font-bold text-white">
                  {t.modeLabels.external}
                </h3>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  {t.externalSyncedDesc}
                </p>
                {mediaUrl && (
                  <div className="mt-2 px-4 py-2.5 rounded-xl bg-black/60 border border-white/10 text-xs sm:text-sm font-mono-tabular text-[#67e8f9] break-all">
                    {mediaUrl}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                {mediaUrl && (
                  <button
                    type="button"
                    onMouseEnter={playNavHover}
                    onClick={() => {
                      playActionClick();
                      window.location.href = mediaUrl;
                    }}
                    className="tv-tile px-6 py-3 rounded-xl bg-[#06b6d4] hover:bg-[#0891b2] text-slate-950 font-bold text-base flex items-center gap-2 cursor-pointer"
                  >
                    <span>{t.openLocalBtn}</span>
                    <ExternalLink className="w-4 h-4" />
                  </button>
                )}

                <button
                  type="button"
                  onMouseEnter={playNavHover}
                  onClick={() => {
                    playBackAction();
                    void onReturnHome();
                  }}
                  className="tv-tile px-6 py-3 rounded-xl bg-[#8b5cf6] hover:bg-[#7c3aed] text-white font-bold text-base flex items-center gap-2 cursor-pointer"
                >
                  <Home className="w-4 h-4" />
                  <span>{t.homeSmartTvBtn}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
