import { useState } from 'react';
import { ArrowUpRight, Maximize2, Minimize2, Play, Youtube } from 'lucide-react';
import { YOUTUBE_FEATURED_EMBEDS } from '../data/defaultData';
import type { Translations } from '../i18n/translations';
import type { PendingExternalRedirect } from '../types/tv';
import { parseYouTubeInput } from '../utils/mediaLinks';
import { playActionClick, playModalOpen, playNavHover } from '../utils/tvSounds';

interface YouTubeTabProps {
  onOpenExternal: (target: PendingExternalRedirect) => void;
  t: Translations['youtube'];
}

const YOUTUBE_LOGO_URL =
  'https://upload.wikimedia.org/wikipedia/commons/0/09/YouTube_full-color_icon_%282017%29.svg';

export function YouTubeTab({ onOpenExternal, t }: YouTubeTabProps) {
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

  const handleYouTubeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseYouTubeInput(ytInput);
    if (!parsed) return;
    setActiveVideoId('');
    setYtEmbedUrl(parsed.embedUrl);
    setYtExternalUrl(parsed.externalUrl);
  };

  const handleSelectFeatured = (videoId: string) => {
    setActiveVideoId(videoId);
    setYtEmbedUrl(`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`);
    setYtExternalUrl(`https://www.youtube.com/watch?v=${videoId}`);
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

      {/* Card principal YouTube */}
      <div className="flex-1 min-h-0 tv-glass rounded-2xl p-4 sm:p-5 flex flex-col gap-3 border border-red-500/25">
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <form onSubmit={handleYouTubeSubmit} className="flex-1 flex items-center gap-2.5 min-w-[260px]">
            <input
              type="text"
              value={ytInput}
              onChange={(e) => setYtInput(e.target.value)}
              placeholder={t.inputPlaceholder}
              className="flex-1 px-4 py-3 rounded-xl bg-black/55 border border-red-500/25 text-base text-white placeholder:text-slate-400 focus:outline-none focus:border-red-500"
            />
            <button
              type="submit"
              className="tv-tile px-5 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-base whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2 shadow-[0_0_20px_rgba(239,68,68,0.35)]"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{t.playBtn}</span>
            </button>
          </form>

          <button
            type="button"
            onClick={() => setYtExpanded((prev) => !prev)}
            className="px-4 py-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 text-sm font-semibold text-white transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0"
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

        {/* Cards com miniaturas ilustrativas dos canais em destaque */}
        {!ytExpanded && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 shrink-0">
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
                  className={`group flex items-center gap-2.5 p-2 rounded-xl border text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-red-500/25 border-red-400 shadow-[0_0_18px_rgba(239,68,68,0.35)]'
                      : 'bg-red-500/10 hover:bg-red-500/20 border-red-500/25'
                  }`}
                >
                  <div className="relative w-20 h-11 rounded-lg overflow-hidden bg-black/70 shrink-0 border border-white/10">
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
                      <span className="w-5 h-5 rounded-full bg-red-600/90 text-white flex items-center justify-center shadow">
                        <Play className="w-2.5 h-2.5 fill-current ml-0.5" />
                      </span>
                    </div>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold">
                      <span className="text-amber-300 truncate">{item.category}</span>
                      <span className="text-slate-500">·</span>
                      <span className="text-red-300 truncate">{item.channel}</span>
                    </div>
                    <p className="text-xs sm:text-sm font-semibold text-white line-clamp-1 leading-tight mt-0.5">
                      {t.featuredTitles[item.id] ?? item.title}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        <div className="flex-1 min-h-[220px] aspect-video lg:aspect-auto rounded-xl overflow-hidden bg-black border border-white/10">
          <iframe
            key={ytEmbedUrl}
            src={ytEmbedUrl}
            title={t.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full border-0"
          />
        </div>
      </div>
    </div>
  );
}
