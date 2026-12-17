import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Maximize2, Minimize2, Pause, Play, Youtube } from 'lucide-react';
import { YOUTUBE_FEATURED_EMBEDS } from '../data/defaultData';
import type { Translations } from '../i18n/translations';
import type { PendingExternalRedirect } from '../types/tv';
import { extractYouTubeVideoId, parseYouTubeInput } from '../utils/mediaLinks';
import { playActionClick, playBackAction, playModalOpen, playNavHover, playPlayStart } from '../utils/tvSounds';
import { loadYouTubeIframeApi, type YTPlayerInstance } from '../utils/youtubePlayerApi';

interface YouTubeTabProps {
  onOpenExternal: (target: PendingExternalRedirect) => void;
  onSyncYouTube?: (youtubeUrl: string) => void;
  t: Translations['youtube'];
}

const YOUTUBE_LOGO_URL =
  'https://upload.wikimedia.org/wikipedia/commons/0/09/YouTube_full-color_icon_%282017%29.svg';

export function YouTubeTab({ onOpenExternal, onSyncYouTube, t }: YouTubeTabProps) {
  const [ytInput, setYtInput] = useState('');
  const [activeVideoId, setActiveVideoId] = useState(YOUTUBE_FEATURED_EMBEDS[0].videoId);
  const [ytEmbedUrl, setYtEmbedUrl] = useState(
    `https://www.youtube.com/embed/${YOUTUBE_FEATURED_EMBEDS[0].videoId}?rel=0`
  );
  const [ytExternalUrl, setYtExternalUrl] = useState(
    `https://www.youtube.com/watch?v=${YOUTUBE_FEATURED_EMBEDS[0].videoId}`
  );
  const [ytExpanded, setYtExpanded] = useState(false);
  const [logoBroken, setLogoBroken] = useState(false);
  const [brokenThumbs, setBrokenThumbs] = useState<Record<string, boolean>>({});
  const [isLocalPlaying, setIsLocalPlaying] = useState(false);

  const playerHostRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);

  useEffect(() => {
    if (!activeVideoId) {
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // Ignora
        }
        playerRef.current = null;
      }
      return;
    }

    let cancelled = false;
    const setupLocalApi = async () => {
      try {
        const YT = await loadYouTubeIframeApi();
        if (cancelled || !playerHostRef.current) return;

        if (playerRef.current) {
          playerRef.current.loadVideoById(activeVideoId, 0);
          return;
        }

        playerRef.current = new YT.Player(playerHostRef.current, {
          width: '100%',
          height: '100%',
          videoId: activeVideoId,
          playerVars: {
            rel: 0,
            modestbranding: 1,
            playsinline: 1,
            enablejsapi: 1,
            origin: window.location.origin,
          },
          events: {
            onStateChange: (event) => {
              if (event.data === YT.PlayerState.PLAYING) setIsLocalPlaying(true);
              if (event.data === YT.PlayerState.PAUSED) setIsLocalPlaying(false);
            },
          },
        });
      } catch {
        // Fallback silencioso
      }
    };

    void setupLocalApi();

    return () => {
      cancelled = true;
    };
  }, [activeVideoId]);

  useEffect(() => {
    return () => {
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // Ignora
        }
        playerRef.current = null;
      }
    };
  }, []);

  const handleYouTubeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const extractedId = extractYouTubeVideoId(ytInput);
    if (extractedId) {
      const watchUrl = `https://www.youtube.com/watch?v=${extractedId}`;
      if (onSyncYouTube) {
        playPlayStart();
        onSyncYouTube(watchUrl);
        return;
      }
      setActiveVideoId(extractedId);
      setYtExternalUrl(watchUrl);
      setIsLocalPlaying(true);
      return;
    }

    const parsed = parseYouTubeInput(ytInput);
    if (!parsed) return;
    setActiveVideoId('');
    setYtEmbedUrl(parsed.embedUrl);
    setYtExternalUrl(parsed.externalUrl);
  };

  const handleSelectFeatured = (videoId: string) => {
    const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
    if (onSyncYouTube) {
      playPlayStart();
      onSyncYouTube(watchUrl);
      return;
    }
    setActiveVideoId(videoId);
    setYtEmbedUrl(`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`);
    setYtExternalUrl(watchUrl);
    setIsLocalPlaying(true);
  };

  return (
    <div className="h-full flex flex-col gap-4 min-h-0">
      {!ytExpanded && (
        <div className="flex flex-wrap items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-red-500/20 border border-red-500/45 flex items-center justify-center text-red-400 shrink-0 shadow-[0_0_24px_rgba(239,68,68,0.22)] p-2">
              {!logoBroken ? (
                <img
                  src={YOUTUBE_LOGO_URL}
                  alt="YouTube"
                  onError={() => setLogoBroken(true)}
                  className="w-full h-full object-contain"
                />
              ) : (
                <Youtube className="w-7 h-7" />
              )}
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-white">
                {t.title}
              </h2>
              <p className="text-base text-rose-100/70">{t.subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onMouseEnter={playNavHover}
            onClick={() => {
              playModalOpen();
              onOpenExternal({
                title: 'YouTube',
                url: ytExternalUrl,
                subtitle: t.subtitle,
              });
            }}
            className="tv-tile px-5 py-2.5 rounded-xl bg-red-600/25 hover:bg-red-600/40 border border-red-500/45 text-base font-semibold text-white flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>{t.openSiteBtn}</span>
            <ArrowUpRight className="w-5 h-5 text-red-300" />
          </button>
        </div>
      )}

      {/* Palco Player (Esquerda) + Lista Lateral (Direita) */}
      <div className="flex-1 min-h-0 grid grid-cols-12 gap-4">
        <div
          className={`${
            ytExpanded ? 'col-span-12' : 'col-span-12 lg:col-span-8 xl:col-span-9'
          } tv-glass rounded-2xl p-4 sm:p-5 flex flex-col gap-3 border border-red-500/25 min-h-0`}
        >
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <form onSubmit={handleYouTubeSubmit} className="flex-1 flex items-center gap-2.5 min-w-[240px]">
              <input
                type="text"
                value={ytInput}
                onChange={(e) => setYtInput(e.target.value)}
                placeholder={t.inputPlaceholder}
                className="flex-1 px-4 py-2.5 rounded-xl bg-black/55 border border-red-500/25 text-base text-white placeholder:text-slate-400 focus:outline-none focus:border-red-500"
              />
              <button
                type="submit"
                className="tv-tile px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-base whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2 shadow-[0_0_20px_rgba(239,68,68,0.35)]"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{t.playBtn}</span>
              </button>
            </form>

            {activeVideoId && (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    playPlayStart();
                    if (onSyncYouTube) {
                      onSyncYouTube(`https://www.youtube.com/watch?v=${activeVideoId}`);
                      return;
                    }
                    playerRef.current?.playVideo();
                  }}
                  aria-label="Play"
                  className={`tv-tab-btn px-3.5 py-2.5 rounded-xl border text-sm font-bold flex items-center gap-1.5 cursor-pointer ${
                    isLocalPlaying
                      ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                      : 'bg-white/[0.06] hover:bg-white/[0.14] border-white/15 text-white'
                  }`}
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Play</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playBackAction();
                    playerRef.current?.pauseVideo();
                  }}
                  aria-label="Pause"
                  className="tv-tab-btn px-3.5 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.14] border border-white/15 text-sm font-bold text-white flex items-center gap-1.5 cursor-pointer"
                >
                  <Pause className="w-4 h-4 fill-current" />
                  <span>Pause</span>
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                playActionClick();
                setYtExpanded((prev) => !prev);
              }}
              className="tv-tab-btn px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 text-sm font-semibold text-white cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              {ytExpanded ? (
                <>
                  <Minimize2 className="w-4 h-4 text-red-400" />
                  <span>{t.restoreBtn}</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-4 h-4 text-red-400" />
                  <span>{t.expandBtn}</span>
                </>
              )}
            </button>
          </div>

          <div className="flex-1 min-h-[260px] aspect-video lg:aspect-auto rounded-xl overflow-hidden bg-black border border-white/10">
            {activeVideoId ? (
              <div ref={playerHostRef} className="w-full h-full" />
            ) : (
              <iframe
                key={ytEmbedUrl}
                src={ytEmbedUrl}
                title={t.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
            )}
          </div>
        </div>

        {/* Lista lateral de vídeos em destaque */}
        {!ytExpanded && (
          <aside className="col-span-12 lg:col-span-4 xl:col-span-3 tv-glass rounded-2xl p-3.5 border border-red-500/25 flex flex-col min-h-0">
            <div className="flex-1 min-h-0 overflow-y-auto tv-scroll pr-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5 content-start">
              {YOUTUBE_FEATURED_EMBEDS.map((item) => {
                const isSelected = activeVideoId === item.videoId;
                const showThumb = Boolean(item.thumbnailUrl) && !brokenThumbs[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={playNavHover}
                    onClick={() => {
                      playActionClick();
                      handleSelectFeatured(item.videoId);
                    }}
                    className={`tv-tile group flex items-center gap-3 p-2.5 rounded-xl border text-left cursor-pointer ${
                      isSelected
                        ? 'bg-red-500/25 border-red-400 shadow-[0_0_20px_rgba(239,68,68,0.35)]'
                        : 'bg-red-500/10 hover:bg-red-500/20 border-red-500/25'
                    }`}
                  >
                    <div className="relative w-24 h-14 rounded-lg overflow-hidden bg-black/70 shrink-0 border border-white/10">
                      {showThumb ? (
                        <img
                          src={item.thumbnailUrl}
                          alt={item.title}
                          loading="lazy"
                          onError={() =>
                            setBrokenThumbs((prev) => ({ ...prev, [item.id]: true }))
                          }
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-red-950/60">
                          <Youtube className="w-5 h-5 text-red-400" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
                        <span className="w-6 h-6 rounded-full bg-red-600/90 text-white flex items-center justify-center shadow">
                          <Play className="w-3 h-3 fill-current ml-0.5" />
                        </span>
                      </div>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold">
                        <span className="text-amber-300 truncate">{item.category}</span>
                        <span className="text-slate-500">·</span>
                        <span className="text-red-300 truncate">{item.channel}</span>
                      </div>
                      <p className="text-sm font-semibold text-white line-clamp-2 leading-snug mt-0.5">
                        {t.featuredTitles[item.id] ?? item.title}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

