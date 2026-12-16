import { ArrowUpRight, Film, PlayCircle, Radio, Tv } from 'lucide-react';
import { FREE_TV_PLATFORMS } from '../data/defaultData';
import type { Translations } from '../i18n/translations';
import type { PendingExternalRedirect } from '../types/tv';
import { playModalOpen, playNavHover } from '../utils/tvSounds';

interface LiveTvTabProps {
  onOpenExternal: (target: PendingExternalRedirect) => void;
  t: Translations['livetv'];
}

function PlatformEmblem({ id, accentHex }: { id: string; accentHex: string }) {
  switch (id) {
    case 'pluto':
      return (
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center border border-white/15 shrink-0"
          style={{ backgroundColor: `${accentHex}20` }}
        >
          <Tv className="w-7 h-7" style={{ color: accentHex }} />
        </div>
      );
    case 'plex':
      return (
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center border border-white/15 shrink-0"
          style={{ backgroundColor: `${accentHex}20` }}
        >
          <PlayCircle className="w-7 h-7" style={{ color: accentHex }} />
        </div>
      );
    case 'runtime':
      return (
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center border border-white/15 shrink-0"
          style={{ backgroundColor: `${accentHex}20` }}
        >
          <Film className="w-7 h-7" style={{ color: accentHex }} />
        </div>
      );
    case 'vix':
      return (
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center border border-white/15 shrink-0"
          style={{ backgroundColor: `${accentHex}20` }}
        >
          <span
            className="font-display text-xl font-bold tracking-tight"
            style={{ color: accentHex }}
          >
            ViX
          </span>
        </div>
      );
    case 'rakuten':
      return (
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center border border-white/15 shrink-0"
          style={{ backgroundColor: `${accentHex}20` }}
        >
          <span className="font-display text-2xl font-bold" style={{ color: accentHex }}>
            R
          </span>
        </div>
      );
    default:
      return (
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center border border-white/15 shrink-0"
          style={{ backgroundColor: `${accentHex}20` }}
        >
          <Radio className="w-7 h-7" style={{ color: accentHex }} />
        </div>
      );
  }
}

export function LiveTvTab({ onOpenExternal, t }: LiveTvTabProps) {
  return (
    <div className="h-full flex flex-col gap-5 min-h-0">
      <div className="flex flex-wrap items-center justify-between gap-4 shrink-0">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-white">
            {t.title}
          </h2>
          <p className="text-base text-slate-400">{t.subtitle}</p>
        </div>

        <p className="text-sm text-[#06b6d4] font-medium">{t.homeHint}</p>
      </div>

      <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 auto-rows-fr overflow-y-auto tv-scroll p-1">
        {FREE_TV_PLATFORMS.map((platform) => {
          const localized = t.platforms[platform.id] ?? {
            categoryLabel: platform.categoryLabel,
            subtitle: platform.subtitle,
          };

          return (
            <button
              key={platform.id}
              type="button"
              onMouseEnter={playNavHover}
              onClick={() => {
                playModalOpen();
                onOpenExternal({
                  title: platform.name,
                  url: platform.url,
                  subtitle: localized.subtitle,
                });
              }}
              className="tv-tile group text-left tv-glass hover:border-[#06b6d4]/60 rounded-2xl p-4 xl:p-5 flex flex-col justify-between gap-3 cursor-pointer"
            >
              <div className="flex items-start justify-between gap-4">
                <PlatformEmblem id={platform.id} accentHex={platform.accentHex} />
                <ArrowUpRight className="w-6 h-6 text-slate-400 group-hover:text-[#06b6d4] transition-colors shrink-0" />
              </div>

              <div className="space-y-1.5">
                <p className="text-sm font-semibold text-slate-400">{localized.categoryLabel}</p>
                <h3 className="font-display text-2xl font-bold text-white group-hover:text-[#06b6d4] transition-colors">
                  {platform.name}
                </h3>
                <p className="text-base text-slate-300 leading-snug">{localized.subtitle}</p>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-base font-semibold text-white">
                <span>{t.watchNow}</span>
                <span className="text-sm text-[#f59e0b]">{t.freeTag}</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
