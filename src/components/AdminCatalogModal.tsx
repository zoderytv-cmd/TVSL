import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Download,
  Edit3,
  Film,
  KeyRound,
  Layers,
  ListPlus,
  Lock,
  Plus,
  RotateCcw,
  Trash2,
  Tv,
  Upload,
  X,
} from 'lucide-react';
import type { Translations } from '../i18n/translations';
import type { CatalogItem, MediaCategory, SeriesAdminPreset } from '../types/tv';
import { convertGoogleDriveUrl, extractGoogleDriveLinksFromText } from '../utils/mediaLinks';

interface AdminCatalogModalProps {
  isOpen: boolean;
  onClose: () => void;
  catalog: CatalogItem[];
  adminPin: string;
  onUpdateCatalog: (nextCatalog: CatalogItem[]) => void;
  onRestoreDefaults: () => void;
  onUpdatePin: (nextPin: string) => void;
  seriesPreset?: SeriesAdminPreset | null;
  t: Translations['admin'];
  categoriesT: Record<MediaCategory, string>;
}

type AdminSection = 'form' | 'batch' | 'list' | 'json' | 'security';

interface BatchEpisodeDraft {
  fileId: string;
  rawUrl: string;
  embedUrl: string;
  season: number;
  episode: number;
  episodeTitle: string;
}

function getSeriesKey(category: MediaCategory, title: string): string {
  return `${category}::${title.trim().toLowerCase()}`;
}

export function AdminCatalogModal({
  isOpen,
  onClose,
  catalog,
  adminPin,
  onUpdateCatalog,
  onRestoreDefaults,
  onUpdatePin,
  seriesPreset,
  t,
  categoriesT,
}: AdminCatalogModalProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pinAttempt, setPinAttempt] = useState('');
  const [pinError, setPinError] = useState('');

  const [section, setSection] = useState<AdminSection>('form');
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<MediaCategory>('Filme');
  const [driveUrl, setDriveUrl] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [season, setSeason] = useState(1);
  const [episode, setEpisode] = useState(1);
  const [episodeTitle, setEpisodeTitle] = useState('');
  const [year, setYear] = useState('2026');
  const [synopsis, setSynopsis] = useState('');
  const [formFeedback, setFormFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  // Batch (Vários Links do Google Drive de uma vez)
  const [batchTitle, setBatchTitle] = useState('');
  const [batchCategory, setBatchCategory] = useState<'Série' | 'Anime'>('Série');
  const [batchCoverUrl, setBatchCoverUrl] = useState('');
  const [batchYear, setBatchYear] = useState('2026');
  const [batchDefaultSeason, setBatchDefaultSeason] = useState(1);
  const [batchRawLinks, setBatchRawLinks] = useState('');
  const [batchHasFolders, setBatchHasFolders] = useState(false);
  const [batchDrafts, setBatchDrafts] = useState<BatchEpisodeDraft[]>([]);
  const [batchFeedback, setBatchFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(
    null
  );

  const [jsonText, setJsonText] = useState('');
  const [jsonFeedback, setJsonFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinSaveFeedback, setPinSaveFeedback] = useState<{
    type: 'ok' | 'err';
    msg: string;
  } | null>(null);

  const seriesGroups = useMemo(() => {
    const map = new Map<
      string,
      {
        key: string;
        title: string;
        category: 'Série' | 'Anime';
        coverUrl?: string;
        year?: string;
        episodes: CatalogItem[];
      }
    >();

    for (const item of catalog) {
      if (item.category !== 'Série' && item.category !== 'Anime') continue;
      const key = getSeriesKey(item.category, item.title);
      const existing = map.get(key);
      if (existing) {
        existing.episodes.push(item);
        if (!existing.coverUrl && item.coverUrl) existing.coverUrl = item.coverUrl;
        if (!existing.year && item.year) existing.year = item.year;
      } else {
        map.set(key, {
          key,
          title: item.title,
          category: item.category,
          coverUrl: item.coverUrl,
          year: item.year,
          episodes: [item],
        });
      }
    }

    const groups = Array.from(map.values());
    groups.forEach((g) => {
      g.episodes.sort((a, b) => {
        const sDiff = (a.season ?? 1) - (b.season ?? 1);
        if (sDiff !== 0) return sDiff;
        return (a.episode ?? 1) - (b.episode ?? 1);
      });
    });

    return groups;
  }, [catalog]);

  const movieItems = useMemo(
    () => catalog.filter((item) => item.category === 'Filme'),
    [catalog]
  );

  const getNextEpisodeForSeries = (
    targetCategory: MediaCategory,
    targetTitle: string,
    targetSeason: number
  ): number => {
    const key = getSeriesKey(targetCategory, targetTitle);
    const group = seriesGroups.find((g) => g.key === key);
    if (!group) return 1;
    const sameSeason = group.episodes.filter((ep) => (ep.season ?? 1) === targetSeason);
    if (sameSeason.length === 0) return 1;
    const maxEp = sameSeason.reduce((max, ep) => Math.max(max, ep.episode ?? 1), 0);
    return maxEp + 1;
  };

  useEffect(() => {
    if (!isOpen) {
      setPinAttempt('');
      setPinError('');
      setFormFeedback(null);
      setBatchFeedback(null);
      setJsonFeedback(null);
      setPinSaveFeedback(null);
      return;
    }

    if (seriesPreset) {
      const presetSeason = seriesPreset.season ?? 1;
      const nextEp = getNextEpisodeForSeries(
        seriesPreset.category,
        seriesPreset.title,
        presetSeason
      );

      if (seriesPreset.mode === 'batch') {
        setBatchTitle(seriesPreset.title);
        setBatchCategory(seriesPreset.category === 'Anime' ? 'Anime' : 'Série');
        setBatchCoverUrl(seriesPreset.coverUrl ?? '');
        setBatchYear(seriesPreset.year ?? '2026');
        setBatchDefaultSeason(presetSeason);
        setSection('batch');
      } else {
        setEditingId(null);
        setTitle(seriesPreset.title);
        setCategory(seriesPreset.category);
        setCoverUrl(seriesPreset.coverUrl ?? '');
        setYear(seriesPreset.year ?? '2026');
        setSeason(presetSeason);
        setEpisode(nextEp);
        setDriveUrl('');
        setEpisodeTitle('');
        setSynopsis('');
        setSection('form');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, seriesPreset]);

  const [isRendered, setIsRendered] = useState(isOpen);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsRendered(true);
      setIsClosing(false);
      return;
    }
    if (!isRendered) return;
    setIsClosing(true);
    const timer = window.setTimeout(() => {
      setIsRendered(false);
      setIsClosing(false);
    }, 200);
    return () => window.clearTimeout(timer);
  }, [isOpen, isRendered]);

  const parsedDrive = useMemo(() => convertGoogleDriveUrl(driveUrl), [driveUrl]);

  if (!isRendered) return null;

  const resetFormFull = () => {
    setEditingId(null);
    setTitle('');
    setCategory('Filme');
    setDriveUrl('');
    setCoverUrl('');
    setSeason(1);
    setEpisode(1);
    setEpisodeTitle('');
    setYear('2026');
    setSynopsis('');
  };

  const applyExistingSeriesToForm = (groupKey: string) => {
    if (!groupKey) {
      setEditingId(null);
      setTitle('');
      setCoverUrl('');
      setSeason(1);
      setEpisode(1);
      setEpisodeTitle('');
      setSynopsis('');
      return;
    }
    const group = seriesGroups.find((g) => g.key === groupKey);
    if (!group) return;
    const lastEp = group.episodes[group.episodes.length - 1];
    const targetSeason = lastEp?.season ?? 1;
    const nextEp = getNextEpisodeForSeries(group.category, group.title, targetSeason);
    setEditingId(null);
    setTitle(group.title);
    setCategory(group.category);
    setCoverUrl(group.coverUrl ?? '');
    setYear(group.year ?? '2026');
    setSeason(targetSeason);
    setEpisode(nextEp);
    setDriveUrl('');
    setEpisodeTitle('');
    setSynopsis('');
    setFormFeedback(null);
  };

  const applyExistingSeriesToBatch = (groupKey: string) => {
    if (!groupKey) {
      setBatchTitle('');
      setBatchCoverUrl('');
      setBatchDefaultSeason(1);
      return;
    }
    const group = seriesGroups.find((g) => g.key === groupKey);
    if (!group) return;
    const lastEp = group.episodes[group.episodes.length - 1];
    setBatchTitle(group.title);
    setBatchCategory(group.category);
    setBatchCoverUrl(group.coverUrl ?? '');
    setBatchYear(group.year ?? '2026');
    setBatchDefaultSeason(lastEp?.season ?? 1);
    setBatchFeedback(null);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinAttempt.trim() === adminPin) {
      setIsAuthenticated(true);
      setPinError('');
      setPinAttempt('');
    } else {
      setPinError(t.wrongPin);
    }
  };

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    setFormFeedback(null);

    if (!title.trim()) {
      setFormFeedback({ type: 'err', msg: t.errNoTitle });
      return;
    }
    if (!parsedDrive.isValid) {
      setFormFeedback({ type: 'err', msg: t.errInvalidDrive });
      return;
    }

    const isEpisodic = category === 'Série' || category === 'Anime';

    const itemPayload: CatalogItem = {
      id: editingId ?? `item-${Date.now()}`,
      title: title.trim(),
      category,
      driveUrl: driveUrl.trim(),
      embedUrl: parsedDrive.embedUrl,
      coverUrl: coverUrl.trim() || undefined,
      year: year.trim() || undefined,
      synopsis: synopsis.trim() || undefined,
      season: isEpisodic ? Math.max(1, season) : undefined,
      episode: isEpisodic ? Math.max(1, episode) : undefined,
      episodeTitle: isEpisodic ? episodeTitle.trim() || undefined : undefined,
      isSample: false,
      isFolder: parsedDrive.isFolder ?? false,
    };

    if (editingId) {
      onUpdateCatalog(catalog.map((item) => (item.id === editingId ? itemPayload : item)));
      setFormFeedback({ type: 'ok', msg: t.okUpdated });
      resetFormFull();
    } else {
      onUpdateCatalog([itemPayload, ...catalog]);
      setFormFeedback({ type: 'ok', msg: t.okAdded });
      if (isEpisodic) {
        // Mantém nome da série, capa, ano e temporada preenchidos para colar o próximo episódio
        setDriveUrl('');
        setEpisodeTitle('');
        setSynopsis('');
        setEpisode((prev) => Math.max(1, prev + 1));
      } else {
        resetFormFull();
      }
    }
  };

  const handleBatchTextChange = (rawText: string) => {
    setBatchRawLinks(rawText);
    setBatchFeedback(null);
    const { files, hasFolderLinks } = extractGoogleDriveLinksFromText(rawText);
    setBatchHasFolders(hasFolderLinks);

    const existingDraftById = new Map(batchDrafts.map((d) => [d.fileId, d]));
    const baseStartEp = batchTitle.trim()
      ? getNextEpisodeForSeries(batchCategory, batchTitle, batchDefaultSeason)
      : 1;

    const nextDrafts: BatchEpisodeDraft[] = files.map((file, idx) => {
      const prev = existingDraftById.get(file.fileId);
      if (prev) return prev;
      return {
        fileId: file.fileId,
        rawUrl: file.rawUrl,
        embedUrl: file.embedUrl,
        season: Math.max(1, batchDefaultSeason),
        episode: baseStartEp + idx,
        episodeTitle: '',
      };
    });

    setBatchDrafts(nextDrafts);
  };

  const handleSaveBatch = (e: React.FormEvent) => {
    e.preventDefault();
    setBatchFeedback(null);

    if (!batchTitle.trim()) {
      setBatchFeedback({ type: 'err', msg: t.errNoTitle });
      return;
    }
    if (batchDrafts.length === 0) {
      setBatchFeedback({ type: 'err', msg: t.errInvalidDrive });
      return;
    }

    const nowTs = Date.now();
    const newItems: CatalogItem[] = batchDrafts.map((draft, idx) => ({
      id: `item-${nowTs}-${idx}`,
      title: batchTitle.trim(),
      category: batchCategory,
      driveUrl: draft.rawUrl,
      embedUrl: draft.embedUrl,
      coverUrl: batchCoverUrl.trim() || undefined,
      year: batchYear.trim() || undefined,
      season: Math.max(1, draft.season),
      episode: Math.max(1, draft.episode),
      episodeTitle: draft.episodeTitle.trim() || undefined,
      isSample: false,
      isFolder: false,
    }));

    onUpdateCatalog([...newItems, ...catalog]);
    setBatchFeedback({ type: 'ok', msg: t.batchOkAdded(newItems.length) });
    setBatchRawLinks('');
    setBatchDrafts([]);
    setBatchHasFolders(false);
  };

  const handleStartEdit = (item: CatalogItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setCategory(item.category);
    setDriveUrl(item.driveUrl);
    setCoverUrl(item.coverUrl ?? '');
    setSeason(item.season ?? 1);
    setEpisode(item.episode ?? 1);
    setEpisodeTitle(item.episodeTitle ?? '');
    setYear(item.year ?? '2026');
    setSynopsis(item.synopsis ?? '');
    setFormFeedback(null);
    setSection('form');
  };

  const handleQuickUpdateNumbers = (id: string, nextSeason: number, nextEpisode: number) => {
    onUpdateCatalog(
      catalog.map((item) =>
        item.id === id
          ? {
              ...item,
              season: Math.max(1, nextSeason),
              episode: Math.max(1, nextEpisode),
            }
          : item
      )
    );
  };

  const handleDeleteItem = (id: string) => {
    onUpdateCatalog(catalog.filter((item) => item.id !== id));
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(catalog, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `nexus-tv-catalog-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (raw: string) => {
    setJsonFeedback(null);
    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        setJsonFeedback({ type: 'err', msg: t.errJsonArray });
        return;
      }
      const normalized: CatalogItem[] = parsed
        .filter((entry) => entry && typeof entry.title === 'string' && typeof entry.driveUrl === 'string')
        .map((entry, idx) => {
          const converted = convertGoogleDriveUrl(entry.driveUrl);
          return {
            id: typeof entry.id === 'string' ? entry.id : `imported-${Date.now()}-${idx}`,
            title: entry.title,
            category:
              entry.category === 'Série' || entry.category === 'Anime' ? entry.category : 'Filme',
            driveUrl: entry.driveUrl,
            embedUrl: converted.isValid ? converted.embedUrl : entry.embedUrl || entry.driveUrl,
            coverUrl: typeof entry.coverUrl === 'string' ? entry.coverUrl : undefined,
            season: typeof entry.season === 'number' ? entry.season : undefined,
            episode: typeof entry.episode === 'number' ? entry.episode : undefined,
            episodeTitle: typeof entry.episodeTitle === 'string' ? entry.episodeTitle : undefined,
            year: typeof entry.year === 'string' ? entry.year : undefined,
            synopsis: typeof entry.synopsis === 'string' ? entry.synopsis : undefined,
            isFolder: converted.isValid ? Boolean(converted.isFolder) : Boolean(entry.isFolder),
          };
        });

      if (normalized.length === 0) {
        setJsonFeedback({ type: 'err', msg: t.errJsonEmpty });
        return;
      }

      onUpdateCatalog(normalized);
      setJsonText('');
      setJsonFeedback({ type: 'ok', msg: t.okJsonImported(normalized.length) });
    } catch {
      setJsonFeedback({ type: 'err', msg: t.errJsonSyntax });
    }
  };

  const handleUploadJsonFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        handleImportJson(reader.result);
      }
    };
    reader.readAsText(file);
  };

  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    setPinSaveFeedback(null);
    if (newPin.trim().length < 4) {
      setPinSaveFeedback({ type: 'err', msg: t.errPinLength });
      return;
    }
    if (newPin.trim() !== confirmPin.trim()) {
      setPinSaveFeedback({ type: 'err', msg: t.errPinMismatch });
      return;
    }
    onUpdatePin(newPin.trim());
    setNewPin('');
    setConfirmPin('');
    setPinSaveFeedback({ type: 'ok', msg: t.okPinSaved });
  };

  const selectedFormSeriesKey =
    !editingId && (category === 'Série' || category === 'Anime') && title.trim()
      ? seriesGroups.find((g) => g.key === getSeriesKey(category, title))?.key ?? ''
      : '';

  const selectedBatchSeriesKey = batchTitle.trim()
    ? seriesGroups.find((g) => g.key === getSeriesKey(batchCategory, batchTitle))?.key ?? ''
    : '';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.title}
      className={`fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 ${
        isClosing ? 'tv-backdrop-exit pointer-events-none' : 'tv-backdrop-enter'
      }`}
    >
      <div
        className={`${
          isClosing ? 'tv-modal-exit' : 'tv-modal-enter'
        } w-full max-w-4xl max-h-[90vh] tv-glass-elevated rounded-2xl flex flex-col overflow-hidden border border-white/15`}
      >
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">{t.title}</h2>
            <p className="text-sm text-slate-400">{t.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeAria}
            className="p-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.14] text-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!isAuthenticated ? (
          <form onSubmit={handleLogin} className="p-8 max-w-md mx-auto w-full flex flex-col gap-5">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#8b5cf6]/20 border border-[#8b5cf6]/50 flex items-center justify-center text-[#8b5cf6] shrink-0">
                <Lock className="w-7 h-7" />
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-white">{t.loginTitle}</h3>
                <p className="text-base text-slate-400">{t.loginHint}</p>
              </div>
            </div>

            <input
              type="password"
              value={pinAttempt}
              onChange={(e) => {
                setPinAttempt(e.target.value);
                setPinError('');
              }}
              placeholder={t.pinPlaceholder}
              autoFocus
              className="w-full px-5 py-3.5 rounded-xl bg-black/60 border border-white/15 text-xl font-mono-tabular text-white placeholder:text-slate-500 focus:outline-none focus:border-[#8b5cf6]"
            />

            {pinError && <p className="text-base text-rose-400 font-medium">{pinError}</p>}

            <button
              type="submit"
              className="tv-tile w-full py-3.5 rounded-xl bg-[#8b5cf6] hover:bg-[#7c3aed] text-white font-bold text-lg cursor-pointer"
            >
              {t.enterBtn}
            </button>
          </form>
        ) : (
          <div className="flex-1 min-h-0 flex flex-col">
            <div className="px-6 py-3 border-b border-white/10 flex flex-wrap items-center gap-2 shrink-0 bg-white/[0.02]">
              <button
                type="button"
                onClick={() => setSection('form')}
                className={`tv-tab-btn px-4 py-2 rounded-xl text-sm sm:text-base font-semibold cursor-pointer flex items-center gap-2 ${
                  section === 'form'
                    ? 'bg-[#8b5cf6] text-white shadow-[0_0_18px_rgba(139,92,246,0.4)]'
                    : 'bg-white/[0.05] text-slate-300 hover:text-white hover:bg-white/[0.09]'
                }`}
              >
                <Plus className="w-4 h-4" />
                <span>{editingId ? t.tabEditing : t.tabAdd}</span>
              </button>

              <button
                type="button"
                onClick={() => setSection('batch')}
                className={`tv-tab-btn px-4 py-2 rounded-xl text-sm sm:text-base font-semibold cursor-pointer flex items-center gap-2 ${
                  section === 'batch'
                    ? 'bg-[#06b6d4] text-slate-950 font-bold shadow-[0_0_18px_rgba(6,182,212,0.4)]'
                    : 'bg-white/[0.05] text-slate-300 hover:text-white hover:bg-white/[0.09]'
                }`}
              >
                <ListPlus className="w-4 h-4" />
                <span>{t.tabBatch}</span>
              </button>

              <button
                type="button"
                onClick={() => setSection('list')}
                className={`tv-tab-btn px-4 py-2 rounded-xl text-sm sm:text-base font-semibold cursor-pointer ${
                  section === 'list'
                    ? 'bg-[#8b5cf6] text-white shadow-[0_0_18px_rgba(139,92,246,0.4)]'
                    : 'bg-white/[0.05] text-slate-300 hover:text-white hover:bg-white/[0.09]'
                }`}
              >
                {t.tabCatalog} ({catalog.length})
              </button>

              <button
                type="button"
                onClick={() => setSection('json')}
                className={`tv-tab-btn px-4 py-2 rounded-xl text-sm sm:text-base font-semibold cursor-pointer ${
                  section === 'json'
                    ? 'bg-[#8b5cf6] text-white shadow-[0_0_18px_rgba(139,92,246,0.4)]'
                    : 'bg-white/[0.05] text-slate-300 hover:text-white hover:bg-white/[0.09]'
                }`}
              >
                {t.tabJson}
              </button>

              <button
                type="button"
                onClick={() => setSection('security')}
                className={`tv-tab-btn px-4 py-2 rounded-xl text-sm sm:text-base font-semibold cursor-pointer flex items-center gap-2 ${
                  section === 'security'
                    ? 'bg-[#8b5cf6] text-white shadow-[0_0_18px_rgba(139,92,246,0.4)]'
                    : 'bg-white/[0.05] text-slate-300 hover:text-white hover:bg-white/[0.09]'
                }`}
              >
                <KeyRound className="w-4 h-4" />
                <span>{t.tabSecurity}</span>
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto tv-scroll p-6">
              <div key={section} className="tv-panel-enter">
              {section === 'form' && (
                <form onSubmit={handleSaveItem} className="space-y-4">
                  {/* Seletor rápido de série já existente para não redigitar tudo */}
                  {!editingId &&
                    (category === 'Série' || category === 'Anime') &&
                    seriesGroups.length > 0 && (
                      <div className="p-3.5 rounded-xl bg-[#06b6d4]/10 border border-[#06b6d4]/30 flex flex-wrap items-center justify-between gap-3">
                        <label className="flex-1 min-w-[240px] space-y-1">
                          <span className="block text-xs font-bold uppercase tracking-wider text-[#67e8f9]">
                            {t.existingSeriesLabel}
                          </span>
                          <select
                            value={selectedFormSeriesKey}
                            onChange={(e) => applyExistingSeriesToForm(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-black/65 border border-white/15 text-sm sm:text-base font-semibold text-white focus:outline-none focus:border-[#06b6d4] cursor-pointer"
                          >
                            <option value="" className="bg-[#12121f]">
                              {t.newSeriesOption}
                            </option>
                            {seriesGroups.map((group) => (
                              <option key={group.key} value={group.key} className="bg-[#12121f]">
                                {group.title} ({categoriesT[group.category]} · {group.episodes.length}{' '}
                                ep.)
                              </option>
                            ))}
                          </select>
                        </label>
                        <p className="text-xs text-slate-300 max-w-sm leading-relaxed">
                          {t.addEpisodeKeepHint}
                        </p>
                      </div>
                    )}

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-6 space-y-1.5">
                      <label className="block text-sm font-semibold text-slate-300">
                        {t.titleLabel}
                      </label>
                      <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder={t.titlePlaceholder}
                        className="w-full px-4 py-3 rounded-xl bg-black/55 border border-white/15 text-base text-white focus:outline-none focus:border-[#06b6d4]"
                      />
                    </div>

                    <div className="md:col-span-4 space-y-1.5">
                      <label className="block text-sm font-semibold text-slate-300">
                        {t.categoryLabel}
                      </label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value as MediaCategory)}
                        className="w-full px-4 py-3 rounded-xl bg-black/55 border border-white/15 text-base text-white focus:outline-none focus:border-[#06b6d4] cursor-pointer"
                      >
                        <option value="Filme" className="bg-[#12121f]">
                          {categoriesT.Filme}
                        </option>
                        <option value="Série" className="bg-[#12121f]">
                          {categoriesT.Série}
                        </option>
                        <option value="Anime" className="bg-[#12121f]">
                          {categoriesT.Anime}
                        </option>
                      </select>
                    </div>

                    <div className="md:col-span-2 space-y-1.5">
                      <label className="block text-sm font-semibold text-slate-300">
                        {t.yearLabel}
                      </label>
                      <input
                        type="text"
                        value={year}
                        onChange={(e) => setYear(e.target.value)}
                        placeholder="2026"
                        className="w-full px-4 py-3 rounded-xl bg-black/55 border border-white/15 text-base text-white font-mono-tabular focus:outline-none focus:border-[#06b6d4]"
                      />
                    </div>
                  </div>

                  {(category === 'Série' || category === 'Anime') && (
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                      <div className="md:col-span-3 space-y-1.5">
                        <label className="block text-sm font-semibold text-[#f59e0b]">
                          {t.seasonLabel}
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={season}
                          onChange={(e) => setSeason(Math.max(1, Number(e.target.value) || 1))}
                          className="w-full px-4 py-3 rounded-xl bg-black/55 border border-[#f59e0b]/40 text-base text-white font-mono-tabular focus:outline-none focus:border-[#f59e0b]"
                        />
                      </div>
                      <div className="md:col-span-3 space-y-1.5">
                        <label className="block text-sm font-semibold text-[#06b6d4]">
                          {t.episodeLabel}
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={episode}
                          onChange={(e) => setEpisode(Math.max(1, Number(e.target.value) || 1))}
                          className="w-full px-4 py-3 rounded-xl bg-black/55 border border-[#06b6d4]/40 text-base text-white font-mono-tabular focus:outline-none focus:border-[#06b6d4]"
                        />
                      </div>
                      <div className="md:col-span-6 space-y-1.5">
                        <label className="block text-sm font-semibold text-slate-300">
                          {t.episodeTitleLabel}
                        </label>
                        <input
                          type="text"
                          value={episodeTitle}
                          onChange={(e) => setEpisodeTitle(e.target.value)}
                          placeholder={t.episodeTitlePlaceholder}
                          className="w-full px-4 py-3 rounded-xl bg-black/55 border border-white/15 text-base text-white focus:outline-none focus:border-[#06b6d4]"
                        />
                      </div>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="block text-sm font-semibold text-slate-300">
                      {t.driveUrlLabel}
                    </label>
                    <input
                      type="text"
                      value={driveUrl}
                      onChange={(e) => setDriveUrl(e.target.value)}
                      placeholder="https://drive.google.com/file/d/ID/view?usp=sharing"
                      className="w-full px-4 py-3 rounded-xl bg-black/55 border border-white/15 text-base text-white focus:outline-none focus:border-[#8b5cf6]"
                    />
                    {driveUrl.trim() && (
                      <div className="px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm">
                        {parsedDrive.isValid ? (
                          <span className="text-[#06b6d4] font-mono-tabular break-all">
                            {t.driveConvertedPrefix} {parsedDrive.embedUrl}
                          </span>
                        ) : (
                          <span className="text-amber-400">{t.driveInvalidHint}</span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-sm font-semibold text-slate-300">
                        {t.coverUrlLabel}
                      </label>
                      <input
                        type="url"
                        value={coverUrl}
                        onChange={(e) => setCoverUrl(e.target.value)}
                        placeholder="https://..."
                        className="w-full px-4 py-3 rounded-xl bg-black/55 border border-white/15 text-base text-white focus:outline-none focus:border-[#06b6d4]"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-sm font-semibold text-slate-300">
                        {t.synopsisLabel}
                      </label>
                      <input
                        type="text"
                        value={synopsis}
                        onChange={(e) => setSynopsis(e.target.value)}
                        placeholder={t.synopsisPlaceholder}
                        className="w-full px-4 py-3 rounded-xl bg-black/55 border border-white/15 text-base text-white focus:outline-none focus:border-[#06b6d4]"
                      />
                    </div>
                  </div>

                  {formFeedback && (
                    <div
                      className={`px-4 py-3 rounded-xl text-base font-medium border ${
                        formFeedback.type === 'ok'
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                          : 'bg-rose-500/15 border-rose-500/40 text-rose-200'
                      }`}
                    >
                      {formFeedback.msg}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                    {(editingId || title.trim() !== '' || driveUrl.trim() !== '') && (
                      <button
                        type="button"
                        onClick={resetFormFull}
                        className="px-5 py-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-base font-semibold text-slate-200 cursor-pointer"
                      >
                        {editingId ? t.cancelEditBtn : t.clearFormBtn}
                      </button>
                    )}
                    <button
                      type="submit"
                      className="tv-tile px-6 py-3 rounded-xl bg-[#8b5cf6] hover:bg-[#7c3aed] text-white font-bold text-base flex items-center gap-2 cursor-pointer"
                    >
                      <Check className="w-5 h-5" />
                      <span>{editingId ? t.saveChangesBtn : t.addCatalogBtn}</span>
                    </button>
                  </div>
                </form>
              )}

              {section === 'batch' && (
                <form onSubmit={handleSaveBatch} className="space-y-4">
                  <div>
                    <h3 className="font-display text-xl font-bold text-white">{t.batchTitle}</h3>
                    <p className="text-sm text-slate-400">{t.batchSubtitle}</p>
                  </div>

                  {seriesGroups.length > 0 && (
                    <div className="p-3.5 rounded-xl bg-[#06b6d4]/10 border border-[#06b6d4]/30">
                      <label className="block space-y-1">
                        <span className="block text-xs font-bold uppercase tracking-wider text-[#67e8f9]">
                          {t.existingSeriesLabel}
                        </span>
                        <select
                          value={selectedBatchSeriesKey}
                          onChange={(e) => applyExistingSeriesToBatch(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-black/65 border border-white/15 text-sm sm:text-base font-semibold text-white focus:outline-none focus:border-[#06b6d4] cursor-pointer"
                        >
                          <option value="" className="bg-[#12121f]">
                            {t.newSeriesOption}
                          </option>
                          {seriesGroups.map((group) => (
                            <option key={group.key} value={group.key} className="bg-[#12121f]">
                              {group.title} ({categoriesT[group.category]} · {group.episodes.length}{' '}
                              ep.)
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-5 space-y-1.5">
                      <label className="block text-sm font-semibold text-slate-300">
                        {t.titleLabel}
                      </label>
                      <input
                        type="text"
                        value={batchTitle}
                        onChange={(e) => setBatchTitle(e.target.value)}
                        placeholder={t.titlePlaceholder}
                        className="w-full px-4 py-3 rounded-xl bg-black/55 border border-white/15 text-base text-white focus:outline-none focus:border-[#06b6d4]"
                      />
                    </div>

                    <div className="md:col-span-3 space-y-1.5">
                      <label className="block text-sm font-semibold text-slate-300">
                        {t.categoryLabel}
                      </label>
                      <select
                        value={batchCategory}
                        onChange={(e) =>
                          setBatchCategory(e.target.value === 'Anime' ? 'Anime' : 'Série')
                        }
                        className="w-full px-4 py-3 rounded-xl bg-black/55 border border-white/15 text-base text-white focus:outline-none focus:border-[#06b6d4] cursor-pointer"
                      >
                        <option value="Série" className="bg-[#12121f]">
                          {categoriesT.Série}
                        </option>
                        <option value="Anime" className="bg-[#12121f]">
                          {categoriesT.Anime}
                        </option>
                      </select>
                    </div>

                    <div className="md:col-span-2 space-y-1.5">
                      <label className="block text-sm font-semibold text-[#f59e0b]">
                        {t.seasonLabel}
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={batchDefaultSeason}
                        onChange={(e) => {
                          const nextS = Math.max(1, Number(e.target.value) || 1);
                          setBatchDefaultSeason(nextS);
                          setBatchDrafts((prev) =>
                            prev.map((row) => ({ ...row, season: nextS }))
                          );
                        }}
                        className="w-full px-4 py-3 rounded-xl bg-black/55 border border-[#f59e0b]/40 text-base text-white font-mono-tabular focus:outline-none focus:border-[#f59e0b]"
                      />
                    </div>

                    <div className="md:col-span-2 space-y-1.5">
                      <label className="block text-sm font-semibold text-slate-300">
                        {t.yearLabel}
                      </label>
                      <input
                        type="text"
                        value={batchYear}
                        onChange={(e) => setBatchYear(e.target.value)}
                        placeholder="2026"
                        className="w-full px-4 py-3 rounded-xl bg-black/55 border border-white/15 text-base text-white font-mono-tabular focus:outline-none focus:border-[#06b6d4]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-semibold text-slate-300">
                      {t.coverUrlLabel}
                    </label>
                    <input
                      type="url"
                      value={batchCoverUrl}
                      onChange={(e) => setBatchCoverUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full px-4 py-2.5 rounded-xl bg-black/55 border border-white/15 text-base text-white focus:outline-none focus:border-[#06b6d4]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-semibold text-slate-300">
                      {t.batchPasteLabel}
                    </label>
                    <textarea
                      rows={4}
                      value={batchRawLinks}
                      onChange={(e) => handleBatchTextChange(e.target.value)}
                      placeholder={t.batchPastePlaceholder}
                      className="w-full p-3.5 rounded-xl bg-black/55 border border-white/15 text-sm font-mono-tabular text-slate-100 focus:outline-none focus:border-[#06b6d4]"
                    />
                  </div>

                  {batchHasFolders && (
                    <div className="px-4 py-3 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-200 text-sm flex items-start gap-2.5">
                      <AlertTriangle className="w-5 h-5 shrink-0 text-amber-400 mt-0.5" />
                      <span>{t.batchFolderWarning}</span>
                    </div>
                  )}

                  {batchDrafts.length === 0 ? (
                    <p className="text-sm text-slate-400 text-center py-4 rounded-xl bg-white/[0.03] border border-white/10">
                      {t.batchNoLinksHint}
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      <h4 className="text-sm font-bold text-[#67e8f9]">
                        {t.batchDetectedTitle} ({batchDrafts.length})
                      </h4>
                      <div className="space-y-2 max-h-60 overflow-y-auto tv-scroll pr-1">
                        {batchDrafts.map((draft, idx) => (
                          <div
                            key={draft.fileId}
                            className="p-3 rounded-xl bg-white/[0.04] border border-white/10 grid grid-cols-12 gap-2.5 items-center"
                          >
                            <div className="col-span-12 sm:col-span-3 min-w-0">
                              <span className="text-[11px] font-bold text-slate-400 block">
                                Link #{idx + 1}
                              </span>
                              <span className="text-xs font-mono-tabular text-[#06b6d4] truncate block">
                                {draft.fileId}
                              </span>
                            </div>

                            <div className="col-span-4 sm:col-span-2">
                              <label className="text-[11px] text-[#f59e0b] font-semibold block mb-0.5">
                                {t.quickSeasonShort}
                              </label>
                              <input
                                type="number"
                                min={1}
                                value={draft.season}
                                onChange={(e) => {
                                  const val = Math.max(1, Number(e.target.value) || 1);
                                  setBatchDrafts((prev) =>
                                    prev.map((row) =>
                                      row.fileId === draft.fileId ? { ...row, season: val } : row
                                    )
                                  );
                                }}
                                className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-[#f59e0b]/40 text-sm font-mono-tabular text-white"
                              />
                            </div>

                            <div className="col-span-4 sm:col-span-2">
                              <label className="text-[11px] text-[#06b6d4] font-semibold block mb-0.5">
                                {t.quickEpisodeShort}
                              </label>
                              <input
                                type="number"
                                min={1}
                                value={draft.episode}
                                onChange={(e) => {
                                  const val = Math.max(1, Number(e.target.value) || 1);
                                  setBatchDrafts((prev) =>
                                    prev.map((row) =>
                                      row.fileId === draft.fileId ? { ...row, episode: val } : row
                                    )
                                  );
                                }}
                                className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-[#06b6d4]/40 text-sm font-mono-tabular text-white"
                              />
                            </div>

                            <div className="col-span-10 sm:col-span-4">
                              <label className="text-[11px] text-slate-400 font-semibold block mb-0.5">
                                {t.episodeTitleLabel}
                              </label>
                              <input
                                type="text"
                                value={draft.episodeTitle}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setBatchDrafts((prev) =>
                                    prev.map((row) =>
                                      row.fileId === draft.fileId
                                        ? { ...row, episodeTitle: val }
                                        : row
                                    )
                                  );
                                }}
                                placeholder={t.episodeTitlePlaceholder}
                                className="w-full px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 text-sm text-white"
                              />
                            </div>

                            <div className="col-span-2 sm:col-span-1 flex justify-end pt-4 sm:pt-0">
                              <button
                                type="button"
                                onClick={() =>
                                  setBatchDrafts((prev) =>
                                    prev.filter((row) => row.fileId !== draft.fileId)
                                  )
                                }
                                aria-label={t.deleteBtn}
                                className="p-2 rounded-lg bg-white/[0.06] hover:bg-rose-500/20 text-rose-300 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {batchFeedback && (
                    <div
                      className={`px-4 py-3 rounded-xl text-base font-medium border ${
                        batchFeedback.type === 'ok'
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                          : 'bg-rose-500/15 border-rose-500/40 text-rose-200'
                      }`}
                    >
                      {batchFeedback.msg}
                    </div>
                  )}

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={batchDrafts.length === 0}
                      className="tv-tile px-6 py-3 rounded-xl bg-[#06b6d4] hover:bg-[#0891b2] disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-bold text-base flex items-center gap-2 cursor-pointer"
                    >
                      <Check className="w-5 h-5" />
                      <span>{t.batchSaveAllBtn(batchDrafts.length)}</span>
                    </button>
                  </div>
                </form>
              )}

              {section === 'list' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <p className="text-base text-slate-300">{t.listSubtitle}</p>
                    <button
                      type="button"
                      onClick={onRestoreDefaults}
                      className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-sm font-semibold text-slate-200 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4 text-[#f59e0b]" />
                      <span>{t.restoreDefaultsBtn}</span>
                    </button>
                  </div>

                  {/* Séries e Animes Agrupados e Ordenados por Temporada / Episódio */}
                  {seriesGroups.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#67e8f9] flex items-center gap-2">
                        <Layers className="w-4 h-4" />
                        <span>{t.seriesGroupTitle}</span>
                      </h3>

                      {seriesGroups.map((group) => (
                        <div
                          key={group.key}
                          className="rounded-2xl bg-white/[0.03] border border-white/10 overflow-hidden"
                        >
                          <div className="px-4 py-3 bg-white/[0.04] border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <Tv className="w-5 h-5 text-[#06b6d4] shrink-0" />
                              <div className="min-w-0">
                                <h4 className="font-display text-lg font-bold text-white truncate">
                                  {group.title}
                                </h4>
                                <p className="text-xs text-slate-400">
                                  {categoriesT[group.category]} · {group.episodes.length} ep.
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  applyExistingSeriesToForm(group.key);
                                  setSection('form');
                                }}
                                className="px-3 py-1.5 rounded-xl bg-[#8b5cf6] hover:bg-[#7c3aed] text-xs font-bold text-white flex items-center gap-1 cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                <span>{t.addEpisodeToSeriesBtn}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  applyExistingSeriesToBatch(group.key);
                                  setSection('batch');
                                }}
                                className="px-3 py-1.5 rounded-xl bg-[#06b6d4]/20 hover:bg-[#06b6d4]/30 border border-[#06b6d4]/40 text-xs font-bold text-[#67e8f9] flex items-center gap-1 cursor-pointer"
                              >
                                <ListPlus className="w-3.5 h-3.5" />
                                <span>{t.batchToSeriesBtn}</span>
                              </button>
                            </div>
                          </div>

                          <div className="divide-y divide-white/10">
                            {group.episodes.map((item) => (
                              <div
                                key={item.id}
                                className="px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                              >
                                <div className="flex items-center gap-2 shrink-0">
                                  <label className="flex items-center gap-1 text-xs text-[#f59e0b] font-semibold">
                                    <span>{t.quickSeasonShort}</span>
                                    <input
                                      type="number"
                                      min={1}
                                      value={item.season ?? 1}
                                      onChange={(e) =>
                                        handleQuickUpdateNumbers(
                                          item.id,
                                          Number(e.target.value) || 1,
                                          item.episode ?? 1
                                        )
                                      }
                                      className="w-14 px-2 py-1 rounded-lg bg-black/60 border border-[#f59e0b]/40 text-xs font-mono-tabular text-white text-center"
                                    />
                                  </label>
                                  <label className="flex items-center gap-1 text-xs text-[#06b6d4] font-semibold">
                                    <span>{t.quickEpisodeShort}</span>
                                    <input
                                      type="number"
                                      min={1}
                                      value={item.episode ?? 1}
                                      onChange={(e) =>
                                        handleQuickUpdateNumbers(
                                          item.id,
                                          item.season ?? 1,
                                          Number(e.target.value) || 1
                                        )
                                      }
                                      className="w-14 px-2 py-1 rounded-lg bg-black/60 border border-[#06b6d4]/40 text-xs font-mono-tabular text-white text-center"
                                    />
                                  </label>
                                </div>

                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-bold text-white truncate">
                                    {item.episodeTitle || `${t.episodeLabel} ${item.episode ?? 1}`}
                                  </p>
                                  <p className="text-xs font-mono-tabular text-slate-400 truncate">
                                    {item.embedUrl}
                                  </p>
                                </div>

                                <div className="flex items-center gap-1.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => handleStartEdit(item)}
                                    className="px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-[#06b6d4]/20 border border-white/10 text-xs font-semibold text-slate-100 flex items-center gap-1 cursor-pointer"
                                  >
                                    <Edit3 className="w-3.5 h-3.5 text-[#06b6d4]" />
                                    <span>{t.editBtn}</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteItem(item.id)}
                                    className="px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-rose-500/20 border border-white/10 text-xs font-semibold text-rose-300 flex items-center gap-1 cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    <span>{t.deleteBtn}</span>
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Filmes */}
                  {movieItems.length > 0 && (
                    <div className="space-y-2.5">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#c4b5fd] flex items-center gap-2">
                        <Film className="w-4 h-4" />
                        <span>{t.moviesGroupTitle}</span>
                      </h3>

                      {movieItems.map((item) => (
                        <div
                          key={item.id}
                          className="p-4 rounded-xl bg-white/[0.04] border border-white/10 flex flex-wrap items-center justify-between gap-4"
                        >
                          <div className="min-w-0 flex-1">
                            <span className="text-xs font-semibold text-[#8b5cf6]">
                              {categoriesT[item.category]}
                            </span>
                            <h4 className="font-display text-lg font-bold text-white truncate">
                              {item.title}
                            </h4>
                            <p className="text-xs font-mono-tabular text-slate-400 truncate">
                              {item.embedUrl}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleStartEdit(item)}
                              className="px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-[#06b6d4]/20 border border-white/10 text-sm font-semibold text-slate-100 flex items-center gap-1.5 cursor-pointer"
                            >
                              <Edit3 className="w-4 h-4 text-[#06b6d4]" />
                              <span>{t.editBtn}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteItem(item.id)}
                              className="px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-rose-500/20 border border-white/10 text-sm font-semibold text-rose-300 flex items-center gap-1.5 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                              <span>{t.deleteBtn}</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {section === 'json' && (
                <div className="space-y-5">
                  <div className="p-5 rounded-xl bg-white/[0.04] border border-white/10 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h3 className="font-display text-lg font-bold text-white">
                        {t.exportTitle}
                      </h3>
                      <p className="text-sm text-slate-400">{t.exportDesc}</p>
                    </div>
                    <button
                      type="button"
                      onClick={handleDownloadJson}
                      className="px-5 py-2.5 rounded-xl bg-[#06b6d4] hover:bg-[#0891b2] text-slate-950 font-bold text-base flex items-center gap-2 cursor-pointer"
                    >
                      <Download className="w-5 h-5" />
                      <span>{t.downloadJsonBtn}</span>
                    </button>
                  </div>

                  <div className="p-5 rounded-xl bg-white/[0.04] border border-white/10 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <h3 className="font-display text-lg font-bold text-white">
                          {t.importTitle}
                        </h3>
                        <p className="text-sm text-slate-400">{t.importDesc}</p>
                      </div>
                      <label className="px-4 py-2.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-base font-semibold text-white flex items-center gap-2 cursor-pointer">
                        <Upload className="w-5 h-5 text-[#8b5cf6]" />
                        <span>{t.selectFileBtn}</span>
                        <input
                          type="file"
                          accept=".json,application/json"
                          onChange={handleUploadJsonFile}
                          className="hidden"
                        />
                      </label>
                    </div>

                    <textarea
                      rows={5}
                      value={jsonText}
                      onChange={(e) => setJsonText(e.target.value)}
                      placeholder='[{"title": "Matrix", "category": "Filme", "driveUrl": "https://drive.google.com/file/d/..."}]'
                      className="w-full p-4 rounded-xl bg-black/55 border border-white/15 text-sm font-mono-tabular text-slate-100 focus:outline-none focus:border-[#8b5cf6]"
                    />

                    {jsonFeedback && (
                      <div
                        className={`px-4 py-3 rounded-xl text-base font-medium border ${
                          jsonFeedback.type === 'ok'
                            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                            : 'bg-rose-500/15 border-rose-500/40 text-rose-200'
                        }`}
                      >
                        {jsonFeedback.msg}
                      </div>
                    )}

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleImportJson(jsonText)}
                        className="px-6 py-2.5 rounded-xl bg-[#8b5cf6] hover:bg-[#7c3aed] text-white font-bold text-base cursor-pointer"
                      >
                        {t.importTextBtn}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {section === 'security' && (
                <form onSubmit={handleSavePin} className="max-w-lg space-y-4">
                  <p className="text-base text-slate-300">{t.pinDesc}</p>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-semibold text-slate-300">
                      {t.newPinLabel}
                    </label>
                    <input
                      type="password"
                      value={newPin}
                      onChange={(e) => setNewPin(e.target.value)}
                      placeholder={t.newPinPlaceholder}
                      className="w-full px-4 py-3 rounded-xl bg-black/55 border border-white/15 text-lg font-mono-tabular text-white focus:outline-none focus:border-[#f59e0b]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-semibold text-slate-300">
                      {t.confirmPinLabel}
                    </label>
                    <input
                      type="password"
                      value={confirmPin}
                      onChange={(e) => setConfirmPin(e.target.value)}
                      placeholder={t.confirmPinPlaceholder}
                      className="w-full px-4 py-3 rounded-xl bg-black/55 border border-white/15 text-lg font-mono-tabular text-white focus:outline-none focus:border-[#f59e0b]"
                    />
                  </div>

                  {pinSaveFeedback && (
                    <div
                      className={`px-4 py-3 rounded-xl text-base font-medium border ${
                        pinSaveFeedback.type === 'ok'
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                          : 'bg-rose-500/15 border-rose-500/40 text-rose-200'
                      }`}
                    >
                      {pinSaveFeedback.msg}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="px-6 py-3 rounded-xl bg-[#f59e0b] hover:bg-[#d97706] text-slate-950 font-bold text-base cursor-pointer"
                  >
                    {t.savePinBtn}
                  </button>
                </form>
              )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
