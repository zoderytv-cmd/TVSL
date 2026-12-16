import { ArrowUpRight, Camera, Compass, Sparkles, Users } from 'lucide-react';
import type { Translations } from '../i18n/translations';
import type { PendingExternalRedirect } from '../types/tv';
import { playModalOpen, playNavHover } from '../utils/tvSounds';

interface PrimfeedTabProps {
  onOpenExternal: (target: PendingExternalRedirect) => void;
  t: Translations['primfeed'];
}

export function PrimfeedTab({ onOpenExternal, t }: PrimfeedTabProps) {
  const shortcuts = [
    {
      id: 'feed',
      title: t.shortcuts.feedTitle,
      description: t.shortcuts.feedDesc,
      url: 'https://www.primfeed.com',
      icon: Sparkles,
    },
    {
      id: 'explore',
      title: t.shortcuts.exploreTitle,
      description: t.shortcuts.exploreDesc,
      url: 'https://www.primfeed.com/explore',
      icon: Compass,
    },
    {
      id: 'photos',
      title: t.shortcuts.photosTitle,
      description: t.shortcuts.photosDesc,
      url: 'https://www.primfeed.com',
      icon: Camera,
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

      <div className="tv-glass rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border border-emerald-500/35 bg-gradient-to-br from-emerald-500/15 via-[#071a15]/85 to-teal-500/10">
        <div className="flex items-start gap-5 max-w-2xl">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center text-emerald-400 shrink-0 shadow-[0_0_24px_rgba(16,185,129,0.22)]">
            <Users className="w-9 h-9" />
          </div>
          <div className="space-y-2">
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
          className="tv-tile px-8 py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-lg shadow-[0_0_28px_rgba(16,185,129,0.4)] flex items-center justify-center gap-3 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>{t.openNowBtn}</span>
          <ArrowUpRight className="w-6 h-6" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 flex-1 min-h-0">
        {shortcuts.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onMouseEnter={playNavHover}
              onClick={() => {
                playModalOpen();
                onOpenExternal({
                  title: `Primfeed · ${item.title}`,
                  url: item.url,
                  subtitle: item.description,
                });
              }}
              className="tv-tile group text-left tv-glass hover:border-emerald-400/60 rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4 cursor-pointer"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="w-13 h-13 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
                  <Icon className="w-7 h-7" />
                </div>
                <ArrowUpRight className="w-6 h-6 text-slate-400 group-hover:text-emerald-400 transition-colors" />
              </div>

              <div className="space-y-1.5">
                <h4 className="font-display text-xl font-bold text-white group-hover:text-emerald-300 transition-colors">
                  {item.title}
                </h4>
                <p className="text-base text-slate-300 leading-snug">{item.description}</p>
              </div>

              <div className="pt-3 border-t border-white/10 text-base font-semibold text-emerald-300">
                {t.accessOnTv}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
