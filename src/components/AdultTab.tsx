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
    <div className="h-full flex flex-col gap-6 min-h-0">
      <div className="flex flex-wrap items-center justify-between gap-4 shrink-0">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-white">{t.title}</h2>
          <p className="text-base text-slate-400">{t.subtitle}</p>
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {ADULT_PLATFORMS.map((site) => {
          const desc = t.sites[site.id] ?? site.subtitle;
          return (
            <button
              key={site.id}
              type="button"
              onMouseEnter={playNavHover}
              onClick={() => {
                playModalOpen();
                onOpenExternal({
                  title: site.name,
                  url: site.url,
                  subtitle: desc,
                });
              }}
              className="tv-tile group text-left tv-glass hover:border-amber-500/60 rounded-2xl p-6 flex flex-col justify-between gap-6 cursor-pointer min-h-[220px]"
            >
              <div className="flex items-start justify-between gap-4">
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center border border-white/15 font-display text-xl font-bold"
                  style={{ backgroundColor: `${site.accentHex}20`, color: site.accentHex }}
                >
                  +18
                </div>
                <ArrowUpRight className="w-6 h-6 text-slate-400 group-hover:text-[#f59e0b] transition-colors" />
              </div>

              <div className="space-y-1.5">
                <p className="text-sm font-semibold text-slate-400">{t.categoryLabel}</p>
                <h3 className="font-display text-2xl font-bold text-white group-hover:text-[#f59e0b] transition-colors">
                  {site.name}
                </h3>
                <p className="text-base text-slate-300">{desc}</p>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-base font-semibold text-white">
                <span>{t.openPortal}</span>
                <span className="text-sm text-[#f59e0b]">{t.fullscreenTag}</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
