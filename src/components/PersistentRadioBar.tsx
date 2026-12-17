import { useEffect, useMemo, useRef } from 'react';
import { Pause, Play, Radio, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';
import type { Translations } from '../i18n/translations';
import type { RadioGenre, RadioStation } from '../types/tv';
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

const SPECTRUM_BAR_COUNT = 22;
const BADGE_BAR_COUNT = 5;

interface GenreTempoProfile {
  speed: number;
  bassWeight: number;
  midWeight: number;
  highWeight: number;
  punch: number;
}

function getGenreTempoProfile(genre?: RadioGenre): GenreTempoProfile {
  switch (genre) {
    case 'Forró':
    case 'Eletrônica / Club / Deep House':
      return { speed: 1.32, bassWeight: 1.15, midWeight: 1.0, highWeight: 1.05, punch: 0.9 };
    case 'Sertanejo':
    case 'Pop & Hits Internacionais':
      return { speed: 1.12, bassWeight: 1.05, midWeight: 1.12, highWeight: 0.95, punch: 0.78 };
    case 'Rock Clássico':
    case 'Synthwave / Cyberpunk':
      return { speed: 1.18, bassWeight: 1.08, midWeight: 1.08, highWeight: 1.04, punch: 0.85 };
    case 'Country':
      return { speed: 0.98, bassWeight: 0.98, midWeight: 1.12, highWeight: 0.88, punch: 0.72 };
    case 'Dark Country':
    case 'Lo-Fi / Chill Beats':
      return { speed: 0.78, bassWeight: 1.2, midWeight: 0.95, highWeight: 0.74, punch: 0.65 };
    default:
      return { speed: 1.05, bassWeight: 1.04, midWeight: 1.04, highWeight: 0.92, punch: 0.75 };
  }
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
  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const peakRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const badgeBarRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const reactiveGlowRef = useRef<HTMLDivElement | null>(null);
  const pulseBoostRef = useRef(0);

  const levelsRef = useRef<Float32Array>(new Float32Array(SPECTRUM_BAR_COUNT).fill(0.08));
  const peaksRef = useRef<Float32Array>(new Float32Array(SPECTRUM_BAR_COUNT).fill(0.08));
  const badgeLevelsRef = useRef<Float32Array>(new Float32Array(BADGE_BAR_COUNT).fill(0.18));

  const effectiveVolume = isMuted ? 0 : Math.max(0, Math.min(1, volume));
  const isAudioAudible = isPlaying && effectiveVolume > 0;
  const tempoProfile = useMemo(
    () => getGenreTempoProfile(currentStation?.genre),
    [currentStation?.genre]
  );

  // Impulso visual suave ao trocar de estação ou dar play
  useEffect(() => {
    if (isAudioAudible) {
      pulseBoostRef.current = 0.45;
    }
  }, [currentStation?.id, isAudioAudible]);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      const staticBase = isAudioAudible ? 0.25 + effectiveVolume * 0.45 : 0.1;
      for (let i = 0; i < SPECTRUM_BAR_COUNT; i++) {
        const bar = barRefs.current[i];
        const peak = peakRefs.current[i];
        const val = isAudioAudible
          ? Math.min(1, staticBase * (0.65 + 0.35 * Math.sin(i * 0.7)))
          : 0.08;
        if (bar) bar.style.transform = `scaleY(${val.toFixed(3)})`;
        if (peak) peak.style.transform = `translate3d(0, ${(-val * 26).toFixed(2)}px, 0)`;
      }
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const sec = (now / 1000) * tempoProfile.speed;
      pulseBoostRef.current = Math.max(0, pulseBoostRef.current - dt * 1.6);

      // Envelope de batida multi-harmônico para simular dinâmica de grave/médio/agudo
      const beatWave = Math.pow(0.5 + 0.5 * Math.sin(sec * Math.PI * 2.1), 2.2);
      const subGroove = 0.5 + 0.5 * Math.sin(sec * 3.7 + 0.8);
      const volumeScale = 0.2 + 0.8 * Math.pow(effectiveVolume, 0.75);

      let totalEnergy = 0;
      const levels = levelsRef.current;
      const peaks = peaksRef.current;

      for (let i = 0; i < SPECTRUM_BAR_COUNT; i++) {
        const norm = i / (SPECTRUM_BAR_COUNT - 1);
        let target = 0.08;

        if (isAudioAudible) {
          const bandWeight =
            norm < 0.32
              ? tempoProfile.bassWeight
              : norm < 0.7
                ? tempoProfile.midWeight
                : tempoProfile.highWeight;

          const waveA = 0.5 + 0.5 * Math.sin(sec * (5.2 + i * 0.42) + i * 0.85);
          const waveB = 0.5 + 0.5 * Math.cos(sec * (8.4 - norm * 2.6) - i * 1.15);
          const shimmer = 0.5 + 0.5 * Math.sin(sec * (13.2 + i * 0.25) + subGroove * 2.2);

          const bassKick = norm < 0.36 ? beatWave * tempoProfile.punch * (1 - norm * 1.6) : 0;
          const raw =
            (waveA * 0.42 + waveB * 0.33 + shimmer * 0.25 + bassKick + pulseBoostRef.current * 0.5) *
            bandWeight;

          target = Math.min(1, Math.max(0.12, raw * volumeScale));
        }

        const current = levels[i];
        const smoothing = target > current ? 1 - Math.exp(-dt * 24) : 1 - Math.exp(-dt * 9.5);
        const next = current + (target - current) * smoothing;
        levels[i] = next;
        totalEnergy += next;

        if (next >= peaks[i]) {
          peaks[i] = next;
        } else {
          peaks[i] = Math.max(next, peaks[i] - dt * 0.52);
        }

        const barEl = barRefs.current[i];
        if (barEl) {
          barEl.style.transform = `scaleY(${next.toFixed(3)})`;
          barEl.style.opacity = isAudioAudible
            ? (0.52 + next * 0.48).toFixed(3)
            : '0.28';
        }

        const peakEl = peakRefs.current[i];
        if (peakEl) {
          const offsetPx = -(peaks[i] * 26);
          peakEl.style.transform = `translate3d(0, ${offsetPx.toFixed(2)}px, 0)`;
          peakEl.style.opacity = isAudioAudible ? '0.92' : '0.2';
        }
      }

      // Atualiza as 5 barras do ícone lateral sincronizadas com as bandas principais
      const badgeLevels = badgeLevelsRef.current;
      for (let b = 0; b < BADGE_BAR_COUNT; b++) {
        const mappedIndex = Math.min(
          SPECTRUM_BAR_COUNT - 1,
          Math.round((b / (BADGE_BAR_COUNT - 1)) * (SPECTRUM_BAR_COUNT - 1))
        );
        const badgeTarget = isAudioAudible
          ? Math.max(0.2, Math.min(1, levels[mappedIndex] * 1.08))
          : 0.16;
        badgeLevels[b] = badgeLevels[b] + (badgeTarget - badgeLevels[b]) * (1 - Math.exp(-dt * 20));
        const badgeEl = badgeBarRefs.current[b];
        if (badgeEl) {
          badgeEl.style.transform = `scaleY(${badgeLevels[b].toFixed(3)})`;
        }
      }

      // Halo superior reativo à energia sonora média
      const avgEnergy = totalEnergy / SPECTRUM_BAR_COUNT;
      if (reactiveGlowRef.current) {
        reactiveGlowRef.current.style.opacity = isAudioAudible
          ? Math.min(1, 0.25 + avgEnergy * 0.95).toFixed(3)
          : '0';
        reactiveGlowRef.current.style.transform = `scaleX(${(0.7 + avgEnergy * 0.45).toFixed(3)})`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isAudioAudible, effectiveVolume, tempoProfile]);

  return (
    <footer
      className="relative z-10 min-h-[66px] shrink-0 px-4 sm:px-6 py-2 border-t border-white/15 backdrop-blur-2xl flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 sm:gap-5 transition-colors duration-500 overflow-hidden"
      style={{ backgroundColor: themeBg }}
    >
      {/* Linha luminosa superior reativa à intensidade do áudio */}
      <div
        ref={reactiveGlowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-center transition-opacity duration-300"
        style={{
          opacity: 0,
          background: `linear-gradient(90deg, transparent 0%, ${accentHex} 28%, #06b6d4 50%, ${accentHex} 72%, transparent 100%)`,
          boxShadow: `0 0 18px ${accentHex}`,
        }}
      />

      <button
        type="button"
        onClick={onOpenRadioTab}
        className="flex items-center gap-3 min-w-0 flex-1 sm:max-w-[260px] lg:max-w-[300px] text-left group cursor-pointer"
      >
        <div
          className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white/[0.06] border flex items-center justify-center shrink-0 transition-all duration-300"
          style={{
            borderColor: isAudioAudible ? `${accentHex}70` : 'rgba(255,255,255,0.12)',
            boxShadow: isAudioAudible ? `0 0 18px ${accentHex}38` : undefined,
          }}
        >
          {isPlaying ? (
            <div className="flex items-end gap-[3px] h-4" aria-hidden="true">
              {Array.from({ length: BADGE_BAR_COUNT }).map((_, idx) => (
                <span
                  key={idx}
                  ref={(el) => {
                    badgeBarRefs.current[idx] = el;
                  }}
                  className="w-[3px] h-full rounded-sm eq-reactive-bar"
                  style={{
                    background:
                      idx % 2 === 0
                        ? `linear-gradient(to top, ${accentHex}, #06b6d4)`
                        : 'linear-gradient(to top, #06b6d4, #f59e0b)',
                    transform: 'scaleY(0.24)',
                  }}
                />
              ))}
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

      {/* Equalizador Visual Multi-Banda Reativo ao Som */}
      <div
        aria-hidden="true"
        className="hidden lg:flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-black/35 border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] shrink-0"
      >
        <div className="flex items-end gap-[3px] h-7">
          {Array.from({ length: SPECTRUM_BAR_COUNT }).map((_, idx) => {
            const isBass = idx < 7;
            const isMid = idx >= 7 && idx < 15;
            const barGradient = isBass
              ? `linear-gradient(to top, ${accentHex}, #06b6d4)`
              : isMid
                ? 'linear-gradient(to top, #06b6d4, #a855f7)'
                : 'linear-gradient(to top, #f59e0b, #ffffff)';

            return (
              <div key={idx} className="relative w-1.5 h-7 flex items-end justify-center">
                <span
                  ref={(el) => {
                    barRefs.current[idx] = el;
                  }}
                  className="w-full h-full rounded-t-sm eq-reactive-bar"
                  style={{
                    background: barGradient,
                    transform: 'scaleY(0.08)',
                    boxShadow: isAudioAudible ? `0 0 8px ${accentHex}40` : undefined,
                  }}
                />
                <span
                  ref={(el) => {
                    peakRefs.current[idx] = el;
                  }}
                  className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] rounded-full bg-white/90 eq-peak-cap"
                  style={{
                    transform: 'translate3d(0, -2px, 0)',
                    opacity: 0.2,
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>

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
