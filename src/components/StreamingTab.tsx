import { useMemo, useState } from 'react';
import { ArrowUpRight, Home, MonitorPlay } from 'lucide-react';
import { STREAMING_PLATFORMS } from '../data/defaultData';
import type { Translations } from '../i18n/translations';
import type { PendingExternalRedirect } from '../types/tv';
import { playModalOpen, playNavHover } from '../utils/tvSounds';

interface StreamingTabProps {
  searchQuery: string;
  onOpenExternal: (target: PendingExternalRedirect) => void;
  t: Translations['streaming'];
}

const BRAND_STYLES: Record<string, { monogram: string; solidText: string }> = {
  netflix: { monogram: 'N', solidText: '#ffffff' },
  max: { monogram: 'MAX', solidText: '#ffffff' },
  disney: { monogram: 'D+', solidText: '#ffffff' },
  globoplay: { monogram: 'G', solidText: '#ffffff' },
  prime: { monogram: 'PV', solidText: '#04121c' },
  appletv: { monogram: 'TV+', solidText: '#090910' },
  paramount: { monogram: 'P+', solidText: '#061326' },
  crunchyroll: { monogram: 'CR', solidText: '#0f0702' },
};

export function StreamingTab({ searchQuery, onOpenExternal, t }: StreamingTabProps) {
  const [litId, setLitId] = useState<string | null>(null);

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

  const litPlatform = useMemo(
    () => STREAMING_PLATFORMS.find((p) => p.id === litId) ?? null,
    [litId]
  );

  return (
    <div className="h-full flex flex-col gap-5 min-h-0">
      <div className="flex flex-wrap items-center justify-between gap-4 shrink-0">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-white">
            {t.title}
          </h2>
          <p className="text-base text-pink-100/75">{t.subtitle}</p>
        </div>

        <p
          className="text-sm font-medium inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all duration-200"
          style={
            litPlatform
              ? {
                  color: '#ffffff',
                  backgroundColor: `${litPlatform.accentHex}28`,
                  borderColor: litPlatform.accentHex,
                  boxShadow: `0 0 18px ${litPlatform.accentHex}44`,
                }
              : {
                  color: '#f9a8d4',
                  backgroundColor: 'rgba(255,255,255,0.04)',
                  borderColor: 'rgba(255,255,255,0.1)',
                }
          }
        >
          <Home
            className="w-4 h-4 shrink-0 transition-colors duration-200"
            style={{ color: litPlatform ? litPlatform.accentHex : '#f472b6' }}
          />
          <span>{t.homeHint}</span>
        </p>
      </div>

      {filteredPlatforms.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center tv-glass rounded-2xl p-8 text-center gap-3">
          <MonitorPlay className="w-12 h-12 text-pink-400" />
          <p className="text-lg text-slate-200">
            {t.noResults} &ldquo;{searchQuery}&rdquo;
          </p>
        </div>
      ) : (
        <div className="flex-1 min-h-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 auto-rows-fr overflow-y-auto tv-scroll p-2">
          {filteredPlatforms.map((platform) => {
            const localized = t.platforms[platform.id] ?? {
              categoryLabel: platform.categoryLabel,
              subtitle: platform.subtitle,
            };
            const brand = BRAND_STYLES[platform.id] ?? {
              monogram: platform.name.slice(0, 2).toUpperCase(),
              solidText: '#ffffff',
            };
            const isLit = litId === platform.id;

            return (
              <button
                key={platform.id}
                type="button"
                onMouseEnter={() => {
                  setLitId(platform.id);
                  playNavHover();
                }}
                onMouseLeave={() => setLitId((prev) => (prev === platform.id ? null : prev))}
                onFocus={() => setLitId(platform.id)}
                onBlur={() => setLitId((prev) => (prev === platform.id ? null : prev))}
                onClick={() => {
                  playModalOpen();
                  onOpenExternal({
                    title: platform.name,
                    url: platform.url,
                    subtitle: localized.subtitle,
                  });
                }}
                style={
                  isLit
                    ? {
                        background: `linear-gradient(155deg, ${platform.accentHex}42 0%, ${platform.accentHex}1c 58%, rgba(12, 12, 22, 0.92) 100%)`,
                        borderColor: platform.accentHex,
                        boxShadow: `0 0 36px ${platform.accentHex}66, 0 16px 30px -10px ${platform.accentHex}55, inset 0 0 28px ${platform.accentHex}24`,
                      }
                    : undefined
                }
                className={`relative overflow-hidden group text-left tv-glass rounded-2xl p-4 xl:p-5 flex flex-col justify-between gap-3 cursor-pointer transition-all duration-200 ${
                  isLit ? '-translate-y-1 scale-[1.018]' : ''
                }`}
              >
                {/* Feixe de luz superior que acende na cor do serviço */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-1.5 transition-opacity duration-200"
                  style={{
                    opacity: isLit ? 1 : 0,
                    background: `linear-gradient(90deg, transparent 0%, ${platform.accentHex} 50%, transparent 100%)`,
                    boxShadow: `0 0 18px ${platform.accentHex}`,
                  }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-14 left-1/2 -translate-x-1/2 w-44 h-28 rounded-full blur-2xl transition-opacity duration-200"
                  style={{
                    opacity: isLit ? 0.55 : 0,
                    backgroundColor: platform.accentHex,
                  }}
                />

                <div className="relative z-10 flex items-start justify-between gap-3">
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center border shrink-0 transition-all duration-200"
                    style={
                      isLit
                        ? {
                            backgroundColor: platform.accentHex,
                            borderColor: '#ffffffaa',
                            boxShadow: `0 0 26px ${platform.accentHex}`,
                          }
                        : {
                            backgroundColor: `${platform.accentHex}22`,
                            borderColor: 'rgba(255,255,255,0.15)',
                            boxShadow: `0 0 18px ${platform.accentHex}25`,
                          }
                    }
                  >
                    <span
                      className="font-display text-xl font-bold tracking-tight transition-colors duration-200"
                      style={{ color: isLit ? brand.solidText : platform.accentHex }}
                    >
                      {brand.monogram}
                    </span>
                  </div>

                  <ArrowUpRight
                    className="w-6 h-6 transition-all duration-200 shrink-0"
                    style={{
                      color: isLit ? platform.accentHex : '#94a3b8',
                      transform: isLit ? 'translate(2px, -2px)' : undefined,
                    }}
                  />
                </div>

                <div className="relative z-10 space-y-1.5">
                  <p
                    className="text-sm font-semibold transition-colors duration-200"
                    style={{ color: isLit ? platform.accentHex : 'rgba(249, 168, 212, 0.9)' }}
                  >
                    {localized.categoryLabel}
                  </p>
                  <h3 className="font-display text-2xl font-bold text-white transition-colors duration-200">
                    {platform.name}
                  </h3>
                  <p className="text-base text-slate-200/90 leading-snug line-clamp-2">
                    {localized.subtitle}
                  </p>
                </div>

                <div
                  className="relative z-10 pt-3 border-t flex items-center justify-between text-base font-semibold text-white transition-colors duration-200"
                  style={{
                    borderColor: isLit ? `${platform.accentHex}55` : 'rgba(255,255,255,0.1)',
                  }}
                >
                  <span style={{ color: isLit ? '#ffffff' : undefined }}>{t.openService}</span>
                  <span
                    className="text-xs font-bold px-2.5 py-0.5 rounded-lg border transition-all duration-200"
                    style={
                      isLit
                        ? {
                            backgroundColor: `${platform.accentHex}33`,
                            borderColor: platform.accentHex,
                            color: '#ffffff',
                            boxShadow: `0 0 14px ${platform.accentHex}55`,
                          }
                        : {
                            backgroundColor: 'rgba(236, 72, 153, 0.2)',
                            borderColor: 'rgba(244, 114, 182, 0.3)',
                            color: '#fbcfe8',
                          }
                    }
                  >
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

