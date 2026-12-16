import { useState } from 'react';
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
          className="w-12 h-12 rounded-xl flex items-center justify-center border border-white/20 bg-slate-950/85 shrink-0"
          style={{ boxShadow: `0 0 16px ${accentHex}30` }}
        >
          <Tv className="w-6 h-6" style={{ color: accentHex }} />
        </div>
      );
    case 'plex':
      return (
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center border border-white/20 bg-slate-950/85 shrink-0"
          style={{ boxShadow: `0 0 16px ${accentHex}30` }}
        >
          <PlayCircle className="w-6 h-6" style={{ color: accentHex }} />
        </div>
      );
    case 'runtime':
      return (
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center border border-white/20 bg-slate-950/85 shrink-0"
          style={{ boxShadow: `0 0 16px ${accentHex}30` }}
        >
          <Film className="w-6 h-6" style={{ color: accentHex }} />
        </div>
      );
    case 'vix':
      return (
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center border border-white/20 bg-slate-950/85 shrink-0"
          style={{ boxShadow: `0 0 16px ${accentHex}30` }}
        >
          <span
            className="font-display text-lg font-bold tracking-tight"
            style={{ color: accentHex }}
          >
            ViX
          </span>
        </div>
      );
    case 'rakuten':
      return (
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center border border-white/20 bg-slate-950/85 shrink-0"
          style={{ boxShadow: `0 0 16px ${accentHex}30` }}
        >
          <span className="font-display text-xl font-bold" style={{ color: accentHex }}>
            R
          </span>
        </div>
      );
    default:
      return (
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center border border-white/20 bg-slate-950/85 shrink-0"
          style={{ boxShadow: `0 0 16px ${accentHex}30` }}
        >
          <Radio className="w-6 h-6" style={{ color: accentHex }} />
        </div>
      );
  }
}

export function LiveTvTab({ onOpenExternal, t }: LiveTvTabProps) {
  const [litId, setLitId] = useState<string | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [brokenLogos, setBrokenLogos] = useState<Record<string, boolean>>({});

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

      <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 auto-rows-fr overflow-y-auto tv-scroll p-2">
        {FREE_TV_PLATFORMS.map((platform) => {
          const localized = t.platforms[platform.id] ?? {
            categoryLabel: platform.categoryLabel,
            subtitle: platform.subtitle,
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
                      borderColor: platform.accentHex,
                      boxShadow: `0 0 32px ${platform.accentHex}55, inset 0 0 22px ${platform.accentHex}1c`,
                    }
                  : undefined
              }
              className={`relative overflow-hidden group text-left tv-glass rounded-2xl flex flex-col justify-between cursor-pointer transition-all duration-200 ${
                isLit ? '-translate-y-1 scale-[1.015]' : ''
              }`}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 z-20 h-1.5 transition-opacity duration-200"
                style={{
                  opacity: isLit ? 1 : 0,
                  background: `linear-gradient(90deg, transparent 0%, ${platform.accentHex} 50%, transparent 100%)`,
                  boxShadow: `0 0 18px ${platform.accentHex}`,
                }}
              />

              {/* Banner ilustrativo */}
              <div className="relative h-28 xl:h-32 w-full overflow-hidden shrink-0 bg-slate-950/75">
                {showCover ? (
                  <img
                    src={platform.imageUrl}
                    alt={platform.name}
                    loading="lazy"
                    onError={() =>
                      setBrokenImages((prev) => ({ ...prev, [platform.id]: true }))
                    }
                    className={`w-full h-full object-cover transition-all duration-300 ${
                      isLit ? 'scale-105 opacity-95' : 'opacity-70'
                    }`}
                  />
                ) : (
                  <div
                    className="w-full h-full"
                    style={{
                      background: `radial-gradient(circle at 30% 30%, ${platform.accentHex}45, rgba(6,24,36,0.95) 75%)`,
                    }}
                  />
                )}

                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    background: isLit
                      ? `linear-gradient(180deg, rgba(6,18,28,0.2) 0%, ${platform.accentHex}34 58%, rgba(8,14,24,0.96) 100%)`
                      : 'linear-gradient(180deg, rgba(6,18,28,0.25) 0%, rgba(8,14,24,0.62) 65%, rgba(8,14,24,0.96) 100%)',
                  }}
                />

                <div className="absolute inset-0 z-10 p-3.5 flex items-end justify-between gap-2">
                  {showLogo ? (
                    <div
                      className={`h-11 max-w-[140px] px-3 py-1.5 rounded-xl border flex items-center justify-center shadow-lg transition-all duration-200 ${
                        platform.logoSurface === 'light'
                          ? 'bg-white/95 border-white/80'
                          : 'bg-slate-950/90 border-white/20'
                      }`}
                      style={
                        isLit
                          ? {
                              borderColor: platform.accentHex,
                              boxShadow: `0 0 18px ${platform.accentHex}75`,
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
                    <PlatformEmblem id={platform.id} accentHex={platform.accentHex} />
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
                      className="w-5 h-5 transition-colors duration-200 shrink-0"
                      style={{ color: isLit ? '#ffffff' : '#cbd5e1' }}
                    />
                  </div>
                </div>
              </div>

              <div className="relative z-10 flex-1 p-4 xl:p-5 flex flex-col justify-between gap-2.5">
                <div className="space-y-1">
                  <p
                    className="text-xs font-bold uppercase tracking-wide transition-colors duration-200"
                    style={{ color: isLit ? platform.accentHex : '#22d3ee' }}
                  >
                    {localized.categoryLabel}
                  </p>
                  <h3 className="font-display text-xl xl:text-2xl font-bold text-white transition-colors">
                    {platform.name}
                  </h3>
                  <p className="text-sm xl:text-base text-slate-200/90 leading-snug line-clamp-2">
                    {localized.subtitle}
                  </p>
                </div>

                <div
                  className="pt-2.5 border-t flex items-center justify-between text-base font-semibold text-white"
                  style={{
                    borderColor: isLit ? `${platform.accentHex}55` : 'rgba(255,255,255,0.1)',
                  }}
                >
                  <span>{t.watchNow}</span>
                  <span className="text-sm text-[#f59e0b]">{t.freeTag}</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
