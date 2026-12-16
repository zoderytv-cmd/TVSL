import { Pause, Play, Radio, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';
import type { Translations } from '../i18n/translations';
import type { RadioStation } from '../types/tv';
import { playNavHover, playVolumeTick } from '../utils/tvSounds';

interface PersistentRadioBarProps {
  currentStation: RadioStation | null;
  isPlaying: boolean;
  volume: number;
  isMuted: boolean;
  onTogglePlay: () => void;
  onPrevStation: () => void;
  onNextStation: () => void;
  onChangeVolume: (val: number) => void;
  onToggleMute: () => void;
  onOpenRadioTab: () => void;
  t: Translations['radio'];
  themeBg?: string;
  accentHex?: string;
}

export function PersistentRadioBar({
  currentStation,
  isPlaying,
  volume,
  isMuted,
  onTogglePlay,
  onPrevStation,
  onNextStation,
  onChangeVolume,
  onToggleMute,
  onOpenRadioTab,
  t,
  themeBg = 'rgba(11, 12, 22, 0.92)',
  accentHex = '#8b5cf6',
}: PersistentRadioBarProps) {
  return (
    <footer
      className="relative z-10 min-h-[64px] shrink-0 px-4 sm:px-6 py-2 border-t border-white/15 backdrop-blur-2xl flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 sm:gap-6 transition-colors duration-500"
      style={{ backgroundColor: themeBg }}
    >
      <button
        type="button"
        onClick={onOpenRadioTab}
        className="flex items-center gap-3 min-w-0 flex-1 sm:max-w-xs md:max-w-sm text-left group cursor-pointer"
      >
        <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center shrink-0">
          {isPlaying ? (
            <div className="flex items-end gap-1 h-4" aria-hidden="true">
              <span
                className="w-1 h-full bg-[#8b5cf6] rounded-sm eq-bar"
                style={{ animationDelay: '0ms' }}
              />
              <span
                className="w-1 h-full bg-[#06b6d4] rounded-sm eq-bar"
                style={{ animationDelay: '160ms' }}
              />
              <span
                className="w-1 h-full bg-[#f59e0b] rounded-sm eq-bar"
                style={{ animationDelay: '320ms' }}
              />
              <span
                className="w-1 h-full bg-[#06b6d4] rounded-sm eq-bar"
                style={{ animationDelay: '480ms' }}
              />
            </div>
          ) : (
            <Radio className="w-5 h-5 text-[#06b6d4]" />
          )}
        </div>

        <div className="min-w-0">
          <p className="text-xs font-semibold text-[#06b6d4] truncate">
            {currentStation ? t.genres[currentStation.genre] : t.defaultTitle}
          </p>
          <p className="font-display text-base sm:text-lg font-bold text-white group-hover:text-[#06b6d4] transition-colors truncate">
            {currentStation ? currentStation.name : t.selectStation}
          </p>
        </div>
      </button>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button
          type="button"
          onMouseEnter={playNavHover}
          onClick={onPrevStation}
          aria-label={t.prevStation}
          className="w-10 h-10 rounded-xl bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 flex items-center justify-center text-slate-200 transition-colors cursor-pointer"
        >
          <SkipBack className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        <button
          type="button"
          onMouseEnter={playNavHover}
          onClick={onTogglePlay}
          aria-label={isPlaying ? t.pauseRadio : t.playRadio}
          className="tv-tile w-11 h-11 rounded-2xl text-slate-950 flex items-center justify-center cursor-pointer transition-colors duration-300"
          style={{
            backgroundColor: accentHex,
            boxShadow: `0 0 22px ${accentHex}70`,
          }}
        >
          {isPlaying ? (
            <Pause className="w-5 h-5 fill-current" />
          ) : (
            <Play className="w-5 h-5 fill-current ml-0.5" />
          )}
        </button>

        <button
          type="button"
          onMouseEnter={playNavHover}
          onClick={onNextStation}
          aria-label={t.nextStation}
          className="w-10 h-10 rounded-xl bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 flex items-center justify-center text-slate-200 transition-colors cursor-pointer"
        >
          <SkipForward className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
      </div>

      <div className="hidden md:flex items-center gap-3 shrink-0">
        <button
          type="button"
          onMouseEnter={playNavHover}
          onClick={onToggleMute}
          aria-label={isMuted ? t.unmuteRadio : t.muteRadio}
          className="w-10 h-10 rounded-xl bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 flex items-center justify-center text-slate-200 transition-colors cursor-pointer"
        >
          {isMuted || volume === 0 ? (
            <VolumeX className="w-5 h-5 text-rose-400" />
          ) : (
            <Volume2 className="w-5 h-5 text-[#06b6d4]" />
          )}
        </button>

        <label className="flex items-center gap-2.5">
          <span className="sr-only">Volume</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.02}
            value={isMuted ? 0 : volume}
            onChange={(e) => {
              const nextVol = Number(e.target.value);
              playVolumeTick(nextVol);
              onChangeVolume(nextVol);
            }}
            className="w-28 lg:w-36 accent-[#06b6d4] cursor-pointer"
          />
          <span className="w-11 text-right text-sm font-mono-tabular text-slate-300">
            {Math.round((isMuted ? 0 : volume) * 100)}%
          </span>
        </label>
      </div>
    </footer>
  );
}
