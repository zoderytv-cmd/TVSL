import { useMemo } from 'react';
import { ArrowUpRight, MonitorPlay } from 'lucide-react';
import { STREAMING_PLATFORMS } from '../data/defaultData';
import type { Translations } from '../i18n/translations';
import type { PendingExternalRedirect } from '../types/tv';
import { playModalOpen, playNavHover } from '../utils/tvSounds';

interface StreamingTabProps {
  searchQuery: string;
  onOpenExternal: (target: PendingExternalRedirect) => void;
  t: Translations['streaming'];
}

const BRAND_MONOGRAMS: Record<string, string> = {
  netflix: 'N',
  max: 'MAX',
  disney: 'D+',
  globoplay: 'G',
  prime: 'PV',
  appletv: 'TV+',
  paramount: 'P+',
  crunchyroll: 'CR',
};

export function StreamingTab({ searchQuery, onOpenExternal, t }: StreamingTabProps) {
  const filteredPlatforms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return STREAMING_PLATFORMS;
    return STREAMING_PLATFORMS.filter((platform) => {
      const localized = t.platforms[platform.id];
      return (
        platform.name.toLowerCase().includes(q) ||
        platform.subtitle.toLowerCase().includes(q) ||
        (localized?.subtitle.toLowerCase().includes(q) ?? false) ||
        (localized?.categoryLabel.toLowerCase().includes(q) ?? false)
      );
    });
  }, [searchQuery, t.platforms]);

  return (
    <div className="h-full flex flex-col gap-5 min-h-0">
      <div className="flex flex-wrap items-center justify-between gap-4 shrink-0">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-white">
            {t.title}
          </h2>
          <p className="text-base text-pink-100/75">{t.subtitle}</p>
        </div>

        <p className="text-sm text-pink-300 font-medium">{t.homeHint}</p>
      </div>

      {filteredPlatforms.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center tv-glass rounded-2xl p-8 text-center gap-3">
          <MonitorPlay className="w-12 h-12 text-pink-400" />
          <p className="text-lg text-slate-200">
            {t.noResults} &ldquo;{searchQuery}&rdquo;
          </p>
        </div>
      ) : (
        <div className="flex-1 min-h-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 auto-rows-fr overflow-y-auto tv-scroll p-1">
          {filteredPlatforms.map((platform) => {
            const localized = t.platforms[platform.id] ?? {
              categoryLabel: platform.categoryLabel,
              subtitle: platform.subtitle,
            };
            const monogram = BRAND_MONOGRAMS[platform.id] ?? platform.name.slice(0, 2).toUpperCase();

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
                className="tv-tile group text-left tv-glass hover:border-pink-400/70 rounded-2xl p-4 xl:p-5 flex flex-col justify-between gap-3 cursor-pointer"
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center border border-white/15 shrink-0 shadow-lg"
                    style={{
                      backgroundColor: `${platform.accentHex}24`,
                      boxShadow: `0 0 22px ${platform.accentHex}28`,
                    }}
                  >
                    <span
                      className="font-display text-xl font-bold tracking-tight"
                      style={{ color: platform.accentHex }}
                    >
                      {monogram}
                    </span>
                  </div>

                  <ArrowUpRight className="w-6 h-6 text-slate-400 group-hover:text-pink-300 transition-colors shrink-0" />
                </div>

                <div className="space-y-1.5">
                  <p className="text-sm font-semibold text-pink-300/90">
                    {localized.categoryLabel}
                  </p>
                  <h3 className="font-display text-2xl font-bold text-white group-hover:text-pink-200 transition-colors">
                    {platform.name}
                  </h3>
                  <p className="text-base text-slate-300 leading-snug line-clamp-2">
                    {localized.subtitle}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/10 flex items-center justify-between text-base font-semibold text-white">
                  <span>{t.openService}</span>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-pink-500/20 text-pink-200 border border-pink-400/30">
                    {t.loginTag}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
