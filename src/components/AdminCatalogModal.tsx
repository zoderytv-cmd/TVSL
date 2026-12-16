import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Download,
  Edit3,
  KeyRound,
  Lock,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { Translations } from '../i18n/translations';
import type { CatalogItem, MediaCategory } from '../types/tv';
import { convertGoogleDriveUrl } from '../utils/mediaLinks';

interface AdminCatalogModalProps {
  isOpen: boolean;
  onClose: () => void;
  catalog: CatalogItem[];
  adminPin: string;
  onUpdateCatalog: (nextCatalog: CatalogItem[]) => void;
  onRestoreDefaults: () => void;
  onUpdatePin: (nextPin: string) => void;
  t: Translations['admin'];
  categoriesT: Record<MediaCategory, string>;
}

type AdminSection = 'form' | 'list' | 'json' | 'security';

export function AdminCatalogModal({
  isOpen,
  onClose,
  catalog,
  adminPin,
  onUpdateCatalog,
  onRestoreDefaults,
  onUpdatePin,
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

  const [jsonText, setJsonText] = useState('');
  const [jsonFeedback, setJsonFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinSaveFeedback, setPinSaveFeedback] = useState<{
    type: 'ok' | 'err';
    msg: string;
  } | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setPinAttempt('');
      setPinError('');
      setFormFeedback(null);
      setJsonFeedback(null);
      setPinSaveFeedback(null);
    }
  }, [isOpen]);

  const parsedDrive = useMemo(() => convertGoogleDriveUrl(driveUrl), [driveUrl]);

  if (!isOpen) return null;

  const resetForm = () => {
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

    const itemPayload: CatalogItem = {
      id: editingId ?? `item-${Date.now()}`,
      title: title.trim(),
      category,
      driveUrl: driveUrl.trim(),
      embedUrl: parsedDrive.embedUrl,
      coverUrl: coverUrl.trim() || undefined,
      year: year.trim() || undefined,
      synopsis: synopsis.trim() || undefined,
      season: category === 'Série' || category === 'Anime' ? Math.max(1, season) : undefined,
      episode: category === 'Série' || category === 'Anime' ? Math.max(1, episode) : undefined,
      episodeTitle:
        category === 'Série' || category === 'Anime' ? episodeTitle.trim() || undefined : undefined,
      isSample: false,
      isFolder: parsedDrive.isFolder ?? false,
    };

    if (editingId) {
      onUpdateCatalog(catalog.map((item) => (item.id === editingId ? itemPayload : item)));
      setFormFeedback({ type: 'ok', msg: t.okUpdated });
    } else {
      onUpdateCatalog([itemPayload, ...catalog]);
      setFormFeedback({ type: 'ok', msg: t.okAdded });
    }

    resetForm();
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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.title}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
    >
      <div className="tv-modal-enter w-full max-w-4xl max-h-[90vh] tv-glass-elevated rounded-2xl flex flex-col overflow-hidden border border-white/15">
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
                className={`px-4 py-2 rounded-xl text-base font-semibold transition-colors cursor-pointer flex items-center gap-2 ${
                  section === 'form'
                    ? 'bg-[#8b5cf6] text-white'
                    : 'bg-white/[0.05] text-slate-300 hover:text-white'
                }`}
              >
                <Plus className="w-4 h-4" />
                <span>{editingId ? t.tabEditing : t.tabAdd}</span>
              </button>

              <button
                type="button"
                onClick={() => setSection('list')}
                className={`px-4 py-2 rounded-xl text-base font-semibold transition-colors cursor-pointer ${
                  section === 'list'
                    ? 'bg-[#8b5cf6] text-white'
                    : 'bg-white/[0.05] text-slate-300 hover:text-white'
                }`}
              >
                {t.tabCatalog} ({catalog.length})
              </button>

              <button
                type="button"
                onClick={() => setSection('json')}
                className={`px-4 py-2 rounded-xl text-base font-semibold transition-colors cursor-pointer ${
                  section === 'json'
                    ? 'bg-[#8b5cf6] text-white'
                    : 'bg-white/[0.05] text-slate-300 hover:text-white'
                }`}
              >
                {t.tabJson}
              </button>

              <button
                type="button"
                onClick={() => setSection('security')}
                className={`px-4 py-2 rounded-xl text-base font-semibold transition-colors cursor-pointer flex items-center gap-2 ${
                  section === 'security'
                    ? 'bg-[#8b5cf6] text-white'
                    : 'bg-white/[0.05] text-slate-300 hover:text-white'
                }`}
              >
                <KeyRound className="w-4 h-4" />
                <span>{t.tabSecurity}</span>
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto tv-scroll p-6">
              {section === 'form' && (
                <form onSubmit={handleSaveItem} className="space-y-4">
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
                        <label className="block text-sm font-semibold text-slate-300">
                          {t.seasonLabel}
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={season}
                          onChange={(e) => setSeason(Number(e.target.value) || 1)}
                          className="w-full px-4 py-3 rounded-xl bg-black/55 border border-white/15 text-base text-white font-mono-tabular focus:outline-none focus:border-[#06b6d4]"
                        />
                      </div>
                      <div className="md:col-span-3 space-y-1.5">
                        <label className="block text-sm font-semibold text-slate-300">
                          {t.episodeLabel}
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={episode}
                          onChange={(e) => setEpisode(Number(e.target.value) || 1)}
                          className="w-full px-4 py-3 rounded-xl bg-black/55 border border-white/15 text-base text-white font-mono-tabular focus:outline-none focus:border-[#06b6d4]"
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
                    {editingId && (
                      <button
                        type="button"
                        onClick={resetForm}
                        className="px-5 py-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-base font-semibold text-slate-200 cursor-pointer"
                      >
                        {t.cancelEditBtn}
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

              {section === 'list' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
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

                  <div className="space-y-2.5">
                    {catalog.map((item) => (
                      <div
                        key={item.id}
                        className="p-4 rounded-xl bg-white/[0.04] border border-white/10 flex flex-wrap items-center justify-between gap-4"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 text-sm text-slate-400">
                            <span className="font-semibold text-[#06b6d4]">
                              {categoriesT[item.category]}
                            </span>
                            {(item.category === 'Série' || item.category === 'Anime') && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono-tabular text-[#f59e0b]">
                                  T{String(item.season ?? 1).padStart(2, '0')}E
                                  {String(item.episode ?? 1).padStart(2, '0')}
                                </span>
                              </>
                            )}
                          </div>
                          <h4 className="font-display text-lg font-bold text-white truncate">
                            {item.title}
                            {item.episodeTitle ? ` — ${item.episodeTitle}` : ''}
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
        )}
      </div>
    </div>
  );
}
