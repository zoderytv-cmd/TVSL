import { useState } from 'react';
import { ArrowUpRight, EyeOff, ShieldCheck } from 'lucide-react';
import { ADULT_PLATFORMS } from '../data/defaultData';
import type { Translations } from '../i18n/translations';
import type { PendingExternalRedirect } from '../types/tv';
import { playChannelSwitch, playModalClose, playModalOpen, playNavHover } from '../utils/tvSounds';

interface AdultTabProps {
  isUnlocked: boolean;
  onUnlock: () => void;
  onLock: () => void;
  onOpenExternal: (target: PendingExternalRedirect) => void;
  t: Translations['adult'];
}

export function AdultTab({
  isUnlocked,
  onUnlock,
  onLock,
  onOpenExternal,
  t,
}: AdultTabProps) {
  const [litId, setLitId] = useState<string | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [brokenLogos, setBrokenLogos] = useState<Record<string, boolean>>({});

  if (!isUnlocked) {
    return (
      <div className="h-full flex items-center justify-center p-4">
        <div className="tv-modal-enter w-full max-w-lg tv-glass-elevated rounded-2xl p-8 flex flex-col gap-6 text-center items-center">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-[#f59e0b] font-display text-2xl font-bold">
            +18
          </div>

          <div className="space-y-2">
            <h2 className="font-display text-2xl font-bold text-white">{t.gateTitle}</h2>
            <p className="text-base text-slate-300 leading-relaxed">{t.gateDesc}</p>
          </div>

          <button
            type="button"
            onMouseEnter={playNavHover}
            onClick={() => {
              playChannelSwitch();
              onUnlock();
            }}
            className="tv-tile w-full py-4 px-6 rounded-xl bg-[#f59e0b] hover:bg-[#d97706] text-slate-950 font-bold text-lg flex items-center justify-center gap-2.5 cursor-pointer"
          >
            <ShieldCheck className="w-6 h-6" />
            <span>{t.enterBtn}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col gap-5 min-h-0">
      <div className="flex flex-wrap items-center justify-between gap-4 shrink-0">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-white">{t.title}</h2>
          <p className="text-base text-slate-300/80">{t.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => {
            playModalClose();
            onLock();
          }}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/50 text-[#f59e0b] text-base font-semibold transition-colors cursor-pointer"
        >
          <EyeOff className="w-5 h-5" />
          <span>{t.hideBtn}</span>
        </button>
      </div>

      <div className="flex-1 min-h-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 auto-rows-fr overflow-y-auto tv-scroll p-2">
        {ADULT_PLATFORMS.map((site) => {
          const desc = t.sites[site.id] ?? site.subtitle;
          const isLit = litId === site.id;
          const showCover = Boolean(site.imageUrl) && !brokenImages[site.id];
          const showLogo = Boolean(site.logoUrl) && !brokenLogos[site.id];

          return (
            <button
              key={site.id}
              type="button"
              onMouseEnter={() => {
                setLitId(site.id);
                playNavHover();
              }}
              onMouseLeave={() => setLitId((prev) => (prev === site.id ? null : prev))}
              onFocus={() => setLitId(site.id)}
              onBlur={() => setLitId((prev) => (prev === site.id ? null : prev))}
              onClick={() => {
                playModalOpen();
                onOpenExternal({
                  title: site.name,
                  url: site.url,
                  subtitle: desc,
                });
              }}
              style={
                isLit
                  ? {
                      borderColor: site.accentHex,
                      boxShadow: `0 0 36px ${site.accentHex}66, inset 0 0 24px ${site.accentHex}22`,
                    }
                  : {
                      borderColor: 'rgba(255,255,255,0.14)',
                    }
              }
              className={`relative overflow-hidden group text-left rounded-2xl border flex flex-col justify-between min-h-[290px] cursor-pointer transition-all duration-200 bg-[#0b0912] ${
                isLit ? '-translate-y-1 scale-[1.016]' : ''
              }`}
            >
              {/* Foto cobrindo 100% do card */}
              {showCover ? (
                <img
                  src={site.imageUrl}
                  alt={site.name}
                  loading="lazy"
                  onError={() =>
                    setBrokenImages((prev) => ({ ...prev, [site.id]: true }))
                  }
                  className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ${
                    isLit ? 'scale-105 brightness-105 opacity-85' : 'brightness-75 opacity-65'
                  }`}
                />
              ) : (
                <div
                  className="absolute inset-0 w-full h-full"
                  style={{
                    background: `radial-gradient(circle at 30% 30%, ${site.accentHex}45, rgba(12,10,18,0.96) 75%)`,
                  }}
                />
              )}

              {/* Degradê cinematográfico sobre toda a foto */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-all duration-300"
                style={{
                  background: isLit
                    ? `linear-gradient(180deg, rgba(10,10,18,0.28) 0%, ${site.accentHex}34 42%, rgba(10,10,18,0.9) 74%, rgba(10,10,18,0.98) 100%)`
                    : 'linear-gradient(180deg, rgba(10,10,18,0.34) 0%, rgba(10,10,18,0.62) 48%, rgba(10,10,18,0.92) 78%, rgba(10,10,18,0.98) 100%)',
                }}
              />

              {/* Feixe de luz superior na cor do portal */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 z-20 h-1.5 transition-opacity duration-200"
                style={{
                  opacity: isLit ? 1 : 0,
                  background: `linear-gradient(90deg, transparent 0%, ${site.accentHex} 50%, transparent 100%)`,
                  boxShadow: `0 0 18px ${site.accentHex}`,
                }}
              />

              {/* Topo sobre a foto */}
              <div className="relative z-10 p-4 flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center border border-white/25 bg-slate-950/85 backdrop-blur-md shadow-lg overflow-hidden shrink-0"
                    style={
                      isLit
                        ? {
                            borderColor: site.accentHex,
                            boxShadow: `0 0 20px ${site.accentHex}88`,
                          }
                        : undefined
                    }
                  >
                    {showLogo ? (
                      <img
                        src={site.logoUrl}
                        alt={`Ícone ${site.name}`}
                        loading="lazy"
                        onError={() =>
                          setBrokenLogos((prev) => ({ ...prev, [site.id]: true }))
                        }
                        className="w-8 h-8 object-contain"
                      />
                    ) : (
                      <span
                        className="font-display text-lg font-bold"
                        style={{ color: site.accentHex }}
                      >
                        +18
                      </span>
                    )}
                  </div>

                  <span
                    className="px-2.5 py-1 rounded-lg text-xs font-bold border bg-slate-950/80 backdrop-blur-sm"
                    style={{
                      borderColor: `${site.accentHex}70`,
                      color: site.accentHex,
                    }}
                  >
                    +18
                  </span>
                </div>

                <div
                  className="p-2 rounded-xl bg-black/55 border border-white/20 backdrop-blur-md transition-all duration-200"
                  style={
                    isLit
                      ? {
                          borderColor: site.accentHex,
                          backgroundColor: `${site.accentHex}44`,
                        }
                      : undefined
                  }
                >
                  <ArrowUpRight className="w-5 h-5 text-white transition-colors duration-200" />
                </div>
              </div>

              {/* Conteúdo inferior sobre a foto */}
              <div className="relative z-10 p-5 flex flex-col gap-3">
                <div className="space-y-1.5">
                  <p
                    className="text-xs font-bold uppercase tracking-wider drop-shadow transition-colors duration-200"
                    style={{ color: isLit ? site.accentHex : '#fbbf24' }}
                  >
                    {t.categoryLabel}
                  </p>
                  <h3 className="font-display text-2xl font-bold text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
                    {site.name}
                  </h3>
                  <p className="text-sm text-slate-200/95 leading-snug line-clamp-2 drop-shadow">
                    {desc}
                  </p>
                </div>

                <div
                  className="pt-3 border-t flex items-center justify-between text-base font-semibold text-white transition-colors duration-200"
                  style={{
                    borderColor: isLit ? `${site.accentHex}70` : 'rgba(255,255,255,0.18)',
                  }}
                >
                  <span>{t.openPortal}</span>
                  <span
                    className="text-sm font-semibold"
                    style={{ color: isLit ? site.accentHex : '#fbbf24' }}
                  >
                    {t.fullscreenTag}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
