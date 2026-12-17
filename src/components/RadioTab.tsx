import { useMemo, useState } from 'react';
import { Pause, Play, Plus, Radio as RadioIcon, Trash2, X } from 'lucide-react';
import { RADIO_GENRES } from '../data/defaultData';
import type { Translations } from '../i18n/translations';
import type { RadioGenre, RadioStation } from '../types/tv';
import { playActionClick, playNavHover } from '../utils/tvSounds';

interface RadioTabProps {
  stations: RadioStation[];
  currentStation: RadioStation | null;
  isPlaying: boolean;
  audioError: string | null;
  searchQuery: string;
  onSelectStation: (station: RadioStation) => void;
  onTogglePlay: () => void;
  onAddCustomStation: (station: Omit<RadioStation, 'id' | 'isCustom'>) => void;
  onDeleteCustomStation: (id: string) => void;
  t: Translations['radio'];
}

export function RadioTab({
  stations,
  currentStation,
  isPlaying,
  audioError,
  searchQuery,
  onSelectStation,
  onTogglePlay,
  onAddCustomStation,
  onDeleteCustomStation,
  t,
}: RadioTabProps) {
  const [selectedGenre, setSelectedGenre] = useState<'all' | RadioGenre>('all');
  const [showAddForm, setShowAddForm] = useState(false);

  const [newName, setNewName] = useState('');
  const [newGenre, setNewGenre] = useState<RadioGenre>('Synthwave / Cyberpunk');
  const [newUrl, setNewUrl] = useState('');
  const [formError, setFormError] = useState('');

  const filteredStations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return stations.filter((s) => {
      if (selectedGenre !== 'all' && s.genre !== selectedGenre) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.genre.toLowerCase().includes(q) ||
        (s.country?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [stations, selectedGenre, searchQuery]);

  const handleCreateStation = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const cleanName = newName.trim();
    const cleanUrl = newUrl.trim();
    if (!cleanName) {
      setFormError(t.errNoName);
      return;
    }
    if (!cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://')) {
      setFormError(t.errBadUrl);
      return;
    }

    onAddCustomStation({
      name: cleanName,
      genre: newGenre,
      streamUrl: cleanUrl,
      country: t.customCountry,
    });

    setNewName('');
    setNewUrl('');
    setShowAddForm(false);
  };

  return (
    <div className="h-full flex flex-col gap-4 min-h-0">
      <div className="flex flex-wrap items-center justify-between gap-4 shrink-0">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-white">
            {t.title}
          </h2>
          <p className="text-base text-slate-400">{t.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="tv-tile flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-fuchsia-600 hover:bg-fuchsia-500 text-white text-base font-semibold whitespace-nowrap shrink-0 cursor-pointer shadow-[0_0_22px_rgba(217,70,239,0.38)]"
        >
          {showAddForm ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
          <span>{showAddForm ? t.closeFormBtn : t.addBtn}</span>
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleCreateStation}
          className="tv-stage-enter tv-glass rounded-2xl p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-end shrink-0 border border-fuchsia-500/30"
        >
          <div className="md:col-span-3 space-y-1.5">
            <label className="block text-sm font-semibold text-slate-300">{t.nameLabel}</label>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder={t.namePlaceholder}
              className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/15 text-base text-white placeholder:text-slate-500 focus:outline-none focus:border-fuchsia-400"
            />
          </div>

          <div className="md:col-span-3 space-y-1.5">
            <label className="block text-sm font-semibold text-slate-300">{t.genreLabel}</label>
            <select
              value={newGenre}
              onChange={(e) => setNewGenre(e.target.value as RadioGenre)}
              className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/15 text-base text-white focus:outline-none focus:border-fuchsia-400 cursor-pointer"
            >
              {RADIO_GENRES.map((genre) => (
                <option key={genre} value={genre} className="bg-[#12121f] text-white">
                  {t.genres[genre]}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-4 space-y-1.5">
            <label className="block text-sm font-semibold text-slate-300">{t.urlLabel}</label>
            <input
              type="url"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder={t.urlPlaceholder}
              className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/15 text-base text-white placeholder:text-slate-500 focus:outline-none focus:border-fuchsia-400"
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              className="w-full px-4 py-2.5 rounded-xl bg-fuchsia-500 hover:bg-fuchsia-400 text-slate-950 font-bold text-base transition-colors cursor-pointer"
            >
              {t.saveBtn}
            </button>
          </div>

          {formError && (
            <p className="md:col-span-12 text-sm font-medium text-rose-400">{formError}</p>
          )}
        </form>
      )}

      <div className="flex items-center gap-2 overflow-x-auto tv-scroll pb-1 shrink-0">
        {(['all', ...RADIO_GENRES] as const).map((genre) => {
          const active = selectedGenre === genre;
          return (
            <button
              key={genre}
              type="button"
              onMouseEnter={playNavHover}
              onClick={() => {
                playActionClick();
                setSelectedGenre(genre);
              }}
              className={`tv-tab-btn px-4 py-2 rounded-xl text-base font-semibold whitespace-nowrap shrink-0 cursor-pointer border ${
                active
                  ? 'bg-fuchsia-500/20 border-fuchsia-400 text-fuchsia-300 shadow-[0_0_16px_rgba(217,70,239,0.28)]'
                  : 'bg-white/[0.04] hover:bg-white/[0.08] border-white/10 text-slate-300 hover:text-white'
              }`}
            >
              {genre === 'all' ? t.allGenres : t.genres[genre]}
            </button>
          );
        })}
      </div>

      {audioError && (
        <div className="px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-base text-amber-200 shrink-0">
          {audioError}
        </div>
      )}

      <div className="flex-1 min-h-0 overflow-y-auto tv-scroll p-1">
        <div
          key={selectedGenre}
          className="tv-panel-enter grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
        >
          {filteredStations.map((station) => {
            const isCurrent = currentStation?.id === station.id;
            const isStationPlaying = isCurrent && isPlaying;

            return (
              <div
                key={station.id}
                className={`tv-tile tv-glass rounded-2xl p-5 flex items-center justify-between gap-4 ${
                  isCurrent
                    ? 'border-[#8b5cf6] bg-[#8b5cf6]/15 shadow-[0_0_24px_rgba(139,92,246,0.2)]'
                    : 'hover:border-white/25'
                }`}
              >
                <button
                  type="button"
                  onMouseEnter={playNavHover}
                  onClick={() => {
                    playActionClick();
                    if (isCurrent) {
                      onTogglePlay();
                    } else {
                      onSelectStation(station);
                    }
                  }}
                  className="flex-1 min-w-0 flex items-center gap-4 text-left cursor-pointer"
                >
                  <div
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 transition-colors ${
                      isStationPlaying
                        ? 'bg-[#8b5cf6] text-white'
                        : 'bg-white/[0.06] text-[#06b6d4] border border-white/10'
                    }`}
                  >
                    {isStationPlaying ? (
                      <Pause className="w-6 h-6 fill-current" />
                    ) : (
                      <Play className="w-6 h-6 fill-current ml-0.5" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-sm text-slate-400">
                      <span className="truncate text-[#06b6d4] font-medium">
                        {t.genres[station.genre]}
                      </span>
                      {station.country && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="shrink-0">
                            {station.isCustom ? t.customCountry : station.country}
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="font-display text-lg font-bold text-white truncate mt-0.5">
                      {station.name}
                    </h3>
                    <div className="mt-1 flex items-center gap-2 text-sm text-slate-400">
                      {isStationPlaying ? (
                        <>
                          <div className="flex items-end gap-0.5 h-3.5" aria-hidden="true">
                            <span
                              className="w-1 h-full bg-[#f59e0b] rounded-sm eq-bar"
                              style={{ animationDelay: '0ms' }}
                            />
                            <span
                              className="w-1 h-full bg-[#06b6d4] rounded-sm eq-bar"
                              style={{ animationDelay: '180ms' }}
                            />
                            <span
                              className="w-1 h-full bg-[#8b5cf6] rounded-sm eq-bar"
                              style={{ animationDelay: '360ms' }}
                            />
                          </div>
                          <span className="text-[#f59e0b] font-semibold">{t.playingNow}</span>
                        </>
                      ) : (
                        <>
                          <RadioIcon className="w-3.5 h-3.5 text-slate-500" />
                          <span>{t.clickToTune}</span>
                        </>
                      )}
                    </div>
                  </div>
                </button>

                {station.isCustom && (
                  <button
                    type="button"
                    onClick={() => onDeleteCustomStation(station.id)}
                    aria-label={`${t.removeAria} ${station.name}`}
                    className="p-2.5 rounded-xl bg-white/[0.04] hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 border border-white/10 transition-colors shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
