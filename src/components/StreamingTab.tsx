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
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [brokenLogos, setBrokenLogos] = useState<Record<string, boolean>>({});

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
            const showCover = Boolean(platform.imageUrl) && !brokenImages[platform.id];
            const showLogo = Boolean(platform.logoUrl) && !brokenLogos[platform.id];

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
                        background: `linear-gradient(155deg, ${platform.accentHex}42 0%, ${platform.accentHex}1c 58%, rgba(12, 12, 22, 0.94) 100%)`,
                        borderColor: platform.accentHex,
                        boxShadow: `0 0 36px ${platform.accentHex}66, 0 16px 30px -10px ${platform.accentHex}55, inset 0 0 28px ${platform.accentHex}24`,
                      }
                    : undefined
                }
                className={`relative overflow-hidden group text-left tv-glass rounded-2xl flex flex-col justify-between cursor-pointer transition-all duration-200 ${
                  isLit ? '-translate-y-1 scale-[1.018]' : ''
                }`}
              >
                {/* Feixe de luz superior que acende na cor do serviço */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 z-20 h-1.5 transition-opacity duration-200"
                  style={{
                    opacity: isLit ? 1 : 0,
                    background: `linear-gradient(90deg, transparent 0%, ${platform.accentHex} 50%, transparent 100%)`,
                    boxShadow: `0 0 18px ${platform.accentHex}`,
                  }}
                />

                {/* Banner ilustrativo da plataforma */}
                <div className="relative h-24 xl:h-28 w-full overflow-hidden shrink-0 bg-slate-950/70">
                  {showCover ? (
                    <img
                      src={platform.imageUrl}
                      alt={platform.name}
                      loading="lazy"
                      onError={() =>
                        setBrokenImages((prev) => ({ ...prev, [platform.id]: true }))
                      }
                      className={`w-full h-full object-cover transition-all duration-300 ${
                        isLit ? 'scale-105 opacity-90' : 'opacity-65'
                      }`}
                    />
                  ) : (
                    <div
                      className="w-full h-full"
                      style={{
                        background: `radial-gradient(circle at 30% 30%, ${platform.accentHex}45, rgba(10,10,20,0.95) 75%)`,
                      }}
                    />
                  )}

                  {/* Gradiente para integrar imagem com o card */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{
                      background: isLit
                        ? `linear-gradient(180deg, rgba(10,10,20,0.18) 0%, ${platform.accentHex}38 55%, rgba(12,12,24,0.94) 100%)`
                        : 'linear-gradient(180deg, rgba(10,10,20,0.22) 0%, rgba(12,12,24,0.6) 65%, rgba(12,12,24,0.96) 100%)',
                    }}
                  />

                  <div className="absolute inset-0 z-10 p-3 flex items-end justify-between gap-2">
                    {showLogo ? (
                      <div
                        className={`h-10 max-w-[140px] px-3 py-1.5 rounded-xl border flex items-center justify-center shadow-lg transition-all duration-200 ${
                          platform.logoSurface === 'light'
                            ? 'bg-white/95 border-white/80'
                            : 'bg-slate-950/90 border-white/20'
                        }`}
                        style={
                          isLit
                            ? {
                                boxShadow: `0 0 20px ${platform.accentHex}88`,
                                borderColor: platform.accentHex,
                              }
                            : undefined
                        }
                      >
                        <img
                          src={platform.logoUrl}
                          alt={`Logo ${platform.name}`}
                          loading="lazy"
                          onError={() =>
                            setBrokenLogos((prev) => ({ ...prev, [platform.id]: true }))
                          }
                          className="max-h-full max-w-full w-auto object-contain"
                        />
                      </div>
                    ) : (
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center border shrink-0 transition-all duration-200"
                        style={
                          isLit
                            ? {
                                backgroundColor: platform.accentHex,
                                borderColor: '#ffffffaa',
                                boxShadow: `0 0 24px ${platform.accentHex}`,
                              }
                            : {
                                backgroundColor: `${platform.accentHex}30`,
                                borderColor: 'rgba(255,255,255,0.2)',
                              }
                        }
                      >
                        <span
                          className="font-display text-lg font-bold tracking-tight"
                          style={{ color: isLit ? brand.solidText : platform.accentHex }}
                        >
                          {brand.monogram}
                        </span>
                      </div>
                    )}

                    <div
                      className="self-start p-1.5 rounded-lg bg-black/50 border border-white/15 backdrop-blur-sm transition-all duration-200"
                      style={
                        isLit
                          ? {
                              borderColor: platform.accentHex,
                              backgroundColor: `${platform.accentHex}33`,
                            }
                          : undefined
                      }
                    >
                      <ArrowUpRight
                        className="w-5 h-5 transition-all duration-200 shrink-0"
                        style={{
                          color: isLit ? '#ffffff' : '#cbd5e1',
                          transform: isLit ? 'translate(1px, -1px)' : undefined,
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Conteúdo do card */}
                <div className="relative z-10 flex-1 p-4 flex flex-col justify-between gap-2.5">
                  <div className="space-y-1">
                    <p
                      className="text-xs font-bold uppercase tracking-wide transition-colors duration-200"
                      style={{ color: isLit ? platform.accentHex : 'rgba(249, 168, 212, 0.9)' }}
                    >
                      {localized.categoryLabel}
                    </p>
                    <h3 className="font-display text-xl font-bold text-white transition-colors duration-200">
                      {platform.name}
                    </h3>
                    <p className="text-sm text-slate-200/90 leading-snug line-clamp-2">
                      {localized.subtitle}
                    </p>
                  </div>

                  <div
                    className="pt-2.5 border-t flex items-center justify-between text-sm font-semibold text-white transition-colors duration-200"
                    style={{
                      borderColor: isLit ? `${platform.accentHex}55` : 'rgba(255,255,255,0.1)',
                    }}
                  >
                    <span>{t.openService}</span>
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
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
