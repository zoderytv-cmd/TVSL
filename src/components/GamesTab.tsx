import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Gamepad2,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { GAMES_CATALOG } from '../data/defaultData';
import type { Translations } from '../i18n/translations';
import type { GameItem } from '../types/tv';
import {
  playActionClick,
  playBackAction,
  playNavHover,
  playPlayStart,
} from '../utils/tvSounds';

interface GamesTabProps {
  searchQuery: string;
  onSyncGame?: (embedUrl: string) => void;
  t: Translations['games'];
}

export function GamesTab({ searchQuery, onSyncGame, t }: GamesTabProps) {
  const [activeGame, setActiveGame] = useState<GameItem | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);
  const [litId, setLitId] = useState<string | null>(null);
  const [brokenCovers, setBrokenCovers] = useState<Record<string, boolean>>({});

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return GAMES_CATALOG;
    return GAMES_CATALOG.filter((game) => {
      const localized = t.items[game.id];
      return (
        game.title.toLowerCase().includes(q) ||
        game.genre.toLowerCase().includes(q) ||
        game.platform.toLowerCase().includes(q) ||
        game.description.toLowerCase().includes(q) ||
        (localized?.genre.toLowerCase().includes(q) ?? false) ||
        (localized?.platform.toLowerCase().includes(q) ?? false) ||
        (localized?.description.toLowerCase().includes(q) ?? false)
      );
    });
  }, [searchQuery, t.items]);

  const handleLaunchGame = (game: GameItem) => {
    playPlayStart();
    if (onSyncGame) {
      onSyncGame(game.embedUrl);
      return;
    }
    setActiveGame(game);
    setReloadNonce((n) => n + 1);
  };

  if (activeGame) {
    const localized = t.items[activeGame.id] ?? {
      platform: activeGame.platform,
      genre: activeGame.genre,
      description: activeGame.description,
    };

    return (
      <div className="h-full flex flex-col gap-3 min-h-0">
        {!isExpanded && (
          <div className="flex flex-wrap items-center justify-between gap-3 shrink-0 tv-glass rounded-2xl px-4 py-3 border border-lime-400/30">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onMouseEnter={playNavHover}
                onClick={() => {
                  playBackAction();
                  setIsExpanded(false);
                  setActiveGame(null);
                }}
                className="tv-tile flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.16] border border-white/15 text-sm font-bold text-white cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-4 h-4 text-lime-400" />
                <span>{t.backToGames}</span>
              </button>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-lg sm:text-xl font-bold text-white truncate">
                    {activeGame.title}
                  </h2>
                  <span className="hidden sm:inline-flex px-2 py-0.5 rounded-lg bg-lime-500/20 border border-lime-400/40 text-lime-300 text-xs font-bold shrink-0">
                    {localized.platform}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-lime-100/75 truncate">{t.controlsTip}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onMouseEnter={playNavHover}
                onClick={() => {
                  playActionClick();
                  setReloadNonce((n) => n + 1);
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.14] border border-white/15 text-sm font-semibold text-white transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 text-lime-400" />
                <span>{t.reloadGame}</span>
              </button>

              <button
                type="button"
                onMouseEnter={playNavHover}
                onClick={() => {
                  playActionClick();
                  setIsExpanded(true);
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-lime-500 hover:bg-lime-400 text-slate-950 text-sm font-bold transition-colors cursor-pointer"
              >
                <Maximize2 className="w-4 h-4" />
                <span>{t.fullscreen}</span>
              </button>
            </div>
          </div>
        )}

        <div className="relative flex-1 min-h-[280px] rounded-2xl overflow-hidden bg-[#090910] border border-lime-400/35 shadow-[0_0_32px_rgba(132,204,22,0.2)]">
          {isExpanded && (
            <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  playActionClick();
                  setIsExpanded(false);
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-950/85 hover:bg-slate-900 border border-lime-400/50 text-white text-sm font-semibold backdrop-blur-md cursor-pointer"
              >
                <Minimize2 className="w-4 h-4 text-lime-400" />
                <span>{t.exitFullscreen}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  playBackAction();
                  setIsExpanded(false);
                  setActiveGame(null);
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-950/85 hover:bg-slate-900 border border-white/20 text-white text-sm font-semibold backdrop-blur-md cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 text-lime-400" />
                <span>{t.backToGames}</span>
              </button>
            </div>
          )}

          <iframe
            key={`${activeGame.id}-${reloadNonce}`}
            src={activeGame.embedUrl}
            title={activeGame.title}
            allow="autoplay; fullscreen; gamepad"
            allowFullScreen
            className="w-full h-full border-0"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col gap-5 min-h-0">
      <div className="flex flex-wrap items-center justify-between gap-4 shrink-0">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-white">
            {t.title}
          </h2>
          <p className="text-base text-lime-100/75">{t.subtitle}</p>
        </div>

        <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-lime-500/15 border border-lime-400/35 text-sm font-semibold text-lime-300">
          <Gamepad2 className="w-4 h-4" />
          <span>{t.badge}</span>
        </span>
      </div>

      {filteredGames.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center tv-glass rounded-2xl p-8 text-center gap-3">
          <Gamepad2 className="w-12 h-12 text-lime-400" />
          <p className="text-lg text-slate-200">
            {t.noResults} &ldquo;{searchQuery}&rdquo;
          </p>
        </div>
      ) : (
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 auto-rows-fr overflow-y-auto tv-scroll p-2">
          {filteredGames.map((game) => {
            const localized = t.items[game.id] ?? {
              platform: game.platform,
              genre: game.genre,
              description: game.description,
            };
            const isLit = litId === game.id;
            const showCover = Boolean(game.coverUrl) && !brokenCovers[game.id];

            return (
              <button
                key={game.id}
                type="button"
                onMouseEnter={() => {
                  setLitId(game.id);
                  playNavHover();
                }}
                onMouseLeave={() => setLitId((prev) => (prev === game.id ? null : prev))}
                onFocus={() => setLitId(game.id)}
                onBlur={() => setLitId((prev) => (prev === game.id ? null : prev))}
                onClick={() => handleLaunchGame(game)}
                style={
                  isLit
                    ? {
                        borderColor: game.accentHex,
                        boxShadow: `0 0 38px ${game.accentHex}70, 0 18px 34px -10px ${game.accentHex}55`,
                      }
                    : {
                        borderColor: 'rgba(255,255,255,0.16)',
                      }
                }
                className={`relative overflow-hidden group text-left rounded-2xl border flex flex-col justify-between min-h-[340px] xl:min-h-[380px] cursor-pointer transition-all duration-200 bg-[#080b0e] ${
                  isLit ? '-translate-y-1 scale-[1.018]' : ''
                }`}
              >
                {/* Capa cobrindo 100% do card */}
                {showCover ? (
                  <img
                    src={game.coverUrl}
                    alt={game.title}
                    loading="lazy"
                    onError={() =>
                      setBrokenCovers((prev) => ({ ...prev, [game.id]: true }))
                    }
                    className={`absolute inset-0 w-full h-full object-cover object-top transition-all duration-500 ${
                      isLit ? 'scale-105 brightness-105' : 'brightness-90'
                    }`}
                  />
                ) : (
                  <div
                    className="absolute inset-0 w-full h-full flex items-center justify-center"
                    style={{
                      background: `radial-gradient(circle at 30% 30%, ${game.accentHex}45, rgba(10,14,18,0.95) 75%)`,
                    }}
                  >
                    <Gamepad2 className="w-20 h-20 opacity-40" style={{ color: game.accentHex }} />
                  </div>
                )}

                {/* Vinheta e degradê para leitura perfeita sobre a capa */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                  style={{
                    background: isLit
                      ? `linear-gradient(180deg, rgba(6,10,14,0.22) 0%, rgba(6,10,14,0.35) 38%, rgba(6,10,14,0.88) 72%, rgba(6,10,14,0.98) 100%)`
                      : `linear-gradient(180deg, rgba(6,10,14,0.32) 0%, rgba(6,10,14,0.45) 42%, rgba(6,10,14,0.92) 75%, rgba(6,10,14,0.99) 100%)`,
                  }}
                />

                {/* Feixe de luz superior na cor do jogo */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 z-20 h-1.5 transition-opacity duration-200"
                  style={{
                    opacity: isLit ? 1 : 0,
                    background: `linear-gradient(90deg, transparent 0%, ${game.accentHex} 50%, transparent 100%)`,
                    boxShadow: `0 0 18px ${game.accentHex}`,
                  }}
                />

                {/* Topo: Plataforma + Botão Play */}
                <div className="relative z-10 p-4 flex items-start justify-between gap-2">
                  <span
                    className="px-3 py-1 rounded-xl text-xs font-bold border bg-slate-950/75 backdrop-blur-md shadow-md"
                    style={{
                      borderColor: `${game.accentHex}80`,
                      color: game.accentHex,
                    }}
                  >
                    {localized.platform}
                  </span>

                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center border border-white/30 shadow-xl transition-transform duration-200 group-hover:scale-110"
                    style={{
                      backgroundColor: game.accentHex,
                      color: '#061206',
                      boxShadow: `0 0 24px ${game.accentHex}99`,
                    }}
                  >
                    <Play className="w-5 h-5 fill-current ml-0.5" />
                  </div>
                </div>

                {/* Rodapé sobre a capa */}
                <div className="relative z-10 p-5 flex flex-col gap-3">
                  <div className="space-y-1">
                    <p
                      className="text-xs font-bold uppercase tracking-wider drop-shadow"
                      style={{ color: isLit ? game.accentHex : '#bef264' }}
                    >
                      {localized.genre}
                    </p>
                    <h3 className="font-display text-3xl font-bold text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
                      {game.title}
                    </h3>
                    <p className="text-sm text-slate-200/95 leading-snug line-clamp-2 drop-shadow">
                      {localized.description}
                    </p>
                  </div>

                  <div
                    className="pt-3 border-t flex items-center justify-between text-base font-semibold text-white"
                    style={{
                      borderColor: isLit ? `${game.accentHex}70` : 'rgba(255,255,255,0.18)',
                    }}
                  >
                    <span>{t.playNow}</span>
                    <span
                      className="text-xs font-bold px-2.5 py-0.5 rounded-lg border backdrop-blur-sm"
                      style={{
                        backgroundColor: `${game.accentHex}30`,
                        borderColor: `${game.accentHex}80`,
                        color: '#ecfccb',
                      }}
                    >
                      {t.directPlayerTag}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}

          {!searchQuery.trim() &&
            [1, 2].map((slot) => (
              <div
                key={`game-slot-${slot}`}
                className="tv-glass rounded-2xl p-6 flex flex-col justify-between gap-4 border border-dashed border-lime-400/25 bg-lime-950/15"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-lime-500/15 border border-lime-400/30 flex items-center justify-center text-lime-300">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <span className="px-3 py-1 rounded-xl bg-lime-500/10 border border-lime-400/25 text-xs font-bold text-lime-300">
                    {t.comingSoonLabel} #{slot + 1}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-display text-xl font-bold text-white/90">
                    {t.comingSoonTitle}
                  </h3>
                  <p className="text-sm text-slate-300/80 leading-relaxed">
                    {t.comingSoonDesc}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/10 text-xs font-semibold text-lime-300/75">
                  EmulatorJS · Web Arcade
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
