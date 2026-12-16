import { useState } from 'react';
import { ArrowUpRight, Camera, Compass, Sparkles, Users } from 'lucide-react';
import type { Translations } from '../i18n/translations';
import type { PendingExternalRedirect } from '../types/tv';
import { playModalOpen, playNavHover } from '../utils/tvSounds';

interface PrimfeedTabProps {
  onOpenExternal: (target: PendingExternalRedirect) => void;
  t: Translations['primfeed'];
}

const PRIMFEED_HERO_IMAGE =
  'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c6/Second_Life_11th_Birthday_Live_Drax_Files_Radio_Hour.jpg/500px-Second_Life_11th_Birthday_Live_Drax_Files_Radio_Hour.jpg';
const PRIMFEED_FAVICON = 'https://www.google.com/s2/favicons?domain=primfeed.com&sz=128';

export function PrimfeedTab({ onOpenExternal, t }: PrimfeedTabProps) {
  const [heroBroken, setHeroBroken] = useState(false);
  const [faviconBroken, setFaviconBroken] = useState(false);
  const [brokenShortcuts, setBrokenShortcuts] = useState<Record<string, boolean>>({});
  const [litId, setLitId] = useState<string | null>(null);

  const shortcuts = [
    {
      id: 'feed',
      title: t.shortcuts.feedTitle,
      description: t.shortcuts.feedDesc,
      url: 'https://www.primfeed.com',
      icon: Sparkles,
      imageUrl:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3a/SL_Motorbike.jpg/500px-SL_Motorbike.jpg',
    },
    {
      id: 'explore',
      title: t.shortcuts.exploreTitle,
      description: t.shortcuts.exploreDesc,
      url: 'https://www.primfeed.com/explore',
      icon: Compass,
      imageUrl:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/24/ACL2009SBH.jpg/500px-ACL2009SBH.jpg',
    },
    {
      id: 'photos',
      title: t.shortcuts.photosTitle,
      description: t.shortcuts.photosDesc,
      url: 'https://www.primfeed.com',
      icon: Camera,
      imageUrl:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2b/Photographer_Photographing_Nevada_Mountains.jpg/500px-Photographer_Photographing_Nevada_Mountains.jpg',
    },
  ];

  return (
    <div className="h-full flex flex-col gap-5 min-h-0 overflow-y-auto tv-scroll p-1">
      <div className="flex flex-wrap items-center justify-between gap-4 shrink-0">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-white">
            {t.title}
          </h2>
          <p className="text-base text-emerald-100/70">{t.subtitle}</p>
        </div>

        <p className="text-sm text-emerald-300 font-medium">{t.homeHint}</p>
      </div>

      {/* Hero card com imagem cobrindo todo o card */}
      <div className="relative overflow-hidden tv-glass rounded-2xl p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border border-emerald-500/40 shrink-0">
        {!heroBroken && (
          <img
            src={PRIMFEED_HERO_IMAGE}
            alt="Second Life Comunidade"
            loading="lazy"
            onError={() => setHeroBroken(true)}
            className="absolute inset-0 w-full h-full object-cover opacity-45"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#041712]/95 via-[#061f18]/82 to-emerald-950/65"
        />

        <div className="relative z-10 flex items-start gap-5 max-w-2xl">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-slate-950/85 border border-emerald-400/50 flex items-center justify-center text-emerald-400 shrink-0 shadow-[0_0_24px_rgba(16,185,129,0.28)] overflow-hidden">
            {!faviconBroken ? (
              <img
                src={PRIMFEED_FAVICON}
                alt="Primfeed"
                onError={() => setFaviconBroken(true)}
                className="w-11 h-11 object-contain"
              />
            ) : (
              <Users className="w-9 h-9" />
            )}
          </div>
          <div className="space-y-1.5">
            <p className="text-sm font-semibold text-emerald-400">{t.badge}</p>
            <h3 className="font-display text-3xl font-bold text-white">{t.headline}</h3>
            <p className="text-base text-slate-200 leading-relaxed">{t.description}</p>
          </div>
        </div>

        <button
          type="button"
          onMouseEnter={playNavHover}
          onClick={() => {
            playModalOpen();
            onOpenExternal({
              title: 'Primfeed',
              url: 'https://www.primfeed.com',
              subtitle: t.badge,
            });
          }}
          className="relative z-10 tv-tile px-8 py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-lg shadow-[0_0_28px_rgba(16,185,129,0.45)] flex items-center justify-center gap-3 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>{t.openNowBtn}</span>
          <ArrowUpRight className="w-6 h-6" />
        </button>
      </div>

      {/* Cards de atalho com fotos cobrindo todo o quadradinho */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 flex-1 min-h-0">
        {shortcuts.map((item) => {
          const Icon = item.icon;
          const isLit = litId === item.id;
          const showCover = !brokenShortcuts[item.id];

          return (
            <button
              key={item.id}
              type="button"
              onMouseEnter={() => {
                setLitId(item.id);
                playNavHover();
              }}
              onMouseLeave={() => setLitId((prev) => (prev === item.id ? null : prev))}
              onFocus={() => setLitId(item.id)}
              onBlur={() => setLitId((prev) => (prev === item.id ? null : prev))}
              onClick={() => {
                playModalOpen();
                onOpenExternal({
                  title: `Primfeed · ${item.title}`,
                  url: item.url,
                  subtitle: item.description,
                });
              }}
              style={
                isLit
                  ? {
                      borderColor: '#34d399',
                      boxShadow: '0 0 34px rgba(16,185,129,0.5)',
                    }
                  : {
                      borderColor: 'rgba(255,255,255,0.14)',
                    }
              }
              className={`relative overflow-hidden group text-left rounded-2xl border flex flex-col justify-between min-h-[220px] cursor-pointer transition-all duration-200 bg-[#051813] ${
                isLit ? '-translate-y-1 scale-[1.015]' : ''
              }`}
            >
              {/* Foto cobrindo 100% do card */}
              {showCover ? (
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  loading="lazy"
                  onError={() =>
                    setBrokenShortcuts((prev) => ({ ...prev, [item.id]: true }))
                  }
                  className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ${
                    isLit ? 'scale-105 brightness-105 opacity-85' : 'brightness-75 opacity-65'
                  }`}
                />
              ) : (
                <div className="absolute inset-0 w-full h-full bg-gradient-to-br from-emerald-500/30 to-slate-950" />
              )}

              {/* Degradê sobre toda a foto */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-all duration-300"
                style={{
                  background: isLit
                    ? 'linear-gradient(180deg, rgba(4,20,16,0.28) 0%, rgba(16,185,129,0.22) 42%, rgba(4,20,16,0.9) 75%, rgba(4,20,16,0.98) 100%)'
                    : 'linear-gradient(180deg, rgba(4,20,16,0.34) 0%, rgba(4,20,16,0.62) 48%, rgba(4,20,16,0.92) 78%, rgba(4,20,16,0.98) 100%)',
                }}
              />

              {/* Feixe de luz superior esmeralda */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 z-20 h-1.5 transition-opacity duration-200"
                style={{
                  opacity: isLit ? 1 : 0,
                  background: 'linear-gradient(90deg, transparent 0%, #34d399 50%, transparent 100%)',
                  boxShadow: '0 0 18px #34d399',
                }}
              />

              <div className="relative z-10 p-4 flex items-start justify-between gap-3">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/25 border border-emerald-400/55 backdrop-blur-md flex items-center justify-center text-emerald-300 shadow-lg">
                  <Icon className="w-6 h-6" />
                </div>
                <div className="p-2 rounded-xl bg-black/55 border border-white/20 backdrop-blur-md">
                  <ArrowUpRight className="w-5 h-5 text-white group-hover:text-emerald-300 transition-colors" />
                </div>
              </div>

              <div className="relative z-10 p-5 flex flex-col gap-3">
                <div className="space-y-1.5">
                  <h4 className="font-display text-xl font-bold text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] group-hover:text-emerald-300 transition-colors">
                    {item.title}
                  </h4>
                  <p className="text-sm sm:text-base text-slate-200/95 leading-snug line-clamp-2 drop-shadow">
                    {item.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/18 text-base font-semibold text-emerald-300">
                  {t.accessOnTv}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
