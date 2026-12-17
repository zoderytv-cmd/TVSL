import { useEffect, useState } from 'react';
import { ExternalLink, Home, X } from 'lucide-react';
import type { Translations } from '../i18n/translations';
import type { PendingExternalRedirect } from '../types/tv';

interface ExternalLaunchModalProps {
  target: PendingExternalRedirect | null;
  onCancel: () => void;
  t: Translations['externalModal'];
}

export function ExternalLaunchModal({ target, onCancel, t }: ExternalLaunchModalProps) {
  const [secondsLeft, setSecondsLeft] = useState(3);
  const [renderedTarget, setRenderedTarget] = useState<PendingExternalRedirect | null>(target);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    if (target) {
      setRenderedTarget(target);
      setIsClosing(false);
      return;
    }
    if (!renderedTarget) return;
    setIsClosing(true);
    const timer = window.setTimeout(() => {
      setRenderedTarget(null);
      setIsClosing(false);
    }, 200);
    return () => window.clearTimeout(timer);
  }, [target, renderedTarget]);

  useEffect(() => {
    if (!target) {
      setSecondsLeft(3);
      return;
    }

    setSecondsLeft(3);
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          window.location.href = target.url;
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [target]);

  if (!renderedTarget) return null;

  const handleOpenNow = () => {
    window.location.href = renderedTarget.url;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="moap-redirect-title"
      className={`fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-6 ${
        isClosing ? 'tv-backdrop-exit pointer-events-none' : 'tv-backdrop-enter'
      }`}
    >
      <div
        className={`${
          isClosing ? 'tv-modal-exit' : 'tv-modal-enter'
        } w-full max-w-xl tv-glass-elevated rounded-2xl p-8 flex flex-col gap-6 border border-[#06b6d4]/40 shadow-[0_0_60px_rgba(6,182,212,0.2)]`}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#06b6d4]/20 border border-[#06b6d4]/50 flex items-center justify-center text-[#06b6d4] shrink-0">
              <Home className="w-7 h-7" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#06b6d4]">{t.openingLabel}</p>
              <h2 id="moap-redirect-title" className="font-display text-2xl font-bold text-white">
                {renderedTarget.title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label={t.cancelAria}
            className="p-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.14] text-slate-300 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 rounded-xl bg-[#f59e0b]/15 border border-[#f59e0b]/40 text-lg font-semibold text-amber-100 leading-relaxed">
          {t.homeNotice}
        </div>

        <p className="text-base text-slate-300">
          {t.redirectingIn}{' '}
          <span className="font-mono-tabular font-bold text-[#06b6d4]">{secondsLeft}s</span>{' '}
          {t.toLabel} <span className="text-slate-100 break-all">{renderedTarget.url}</span>
        </p>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-3 rounded-xl bg-white/[0.07] hover:bg-white/[0.14] text-base font-semibold text-slate-200 transition-colors cursor-pointer"
          >
            {t.cancelBtn}
          </button>
          <button
            type="button"
            onClick={handleOpenNow}
            className="tv-tile px-6 py-3 rounded-xl bg-[#06b6d4] hover:bg-[#0891b2] text-slate-950 font-bold text-base flex items-center gap-2 cursor-pointer"
          >
            <span>{t.openNowBtn}</span>
            <ExternalLink className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
