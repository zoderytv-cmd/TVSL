import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Eye,
  EyeOff,
  Gamepad2,
  Globe,
  Home,
  LayoutGrid,
  MonitorPlay,
  Radio,
  Search,
  Settings,
  ShoppingBag,
  Tv,
  Users,
  Volume2,
  VolumeX,
  X,
  Youtube,
} from 'lucide-react';
import { AdminCatalogModal } from './components/AdminCatalogModal';
import { AdultTab } from './components/AdultTab';
import { CinemaTab } from './components/CinemaTab';
import { ExternalLaunchModal } from './components/ExternalLaunchModal';
import { GamesTab } from './components/GamesTab';
import { GoogleTab } from './components/GoogleTab';
import { LiveTvTab } from './components/LiveTvTab';
import { NexusLogo } from './components/NexusLogo';
import { PersistentRadioBar } from './components/PersistentRadioBar';
import { PrimfeedTab } from './components/PrimfeedTab';
import { RadioTab } from './components/RadioTab';
import { StoreTab } from './components/StoreTab';
import { StreamingTab } from './components/StreamingTab';
import { UnifiedSyncPlayer } from './components/UnifiedSyncPlayer';
import { YouTubeTab } from './components/YouTubeTab';
import {
  DEFAULT_ADMIN_PIN,
  DEFAULT_CATALOG,
  DEFAULT_RADIO_STATIONS,
  STORAGE_KEYS,
} from './data/defaultData';
import { TRANSLATIONS, type Language } from './i18n/translations';
import type {
  CatalogItem,
  PendingExternalRedirect,
  RadioStation,
  SeriesAdminPreset,
  TvTab,
} from './types/tv';
import { buildGoogleSearchUrl } from './utils/mediaLinks';
import {
  fetchTvRow,
  getTvUuidFromUrl,
  normalizeTvMode,
  notifyLslPrim,
  subscribeTvRow,
  type TvSyncPatch,
  type TvSyncRow,
  writeTvState,
} from './utils/supabaseTvSync';
import {
  playActionClick,
  playBackAction,
  playChannelSwitch,
  playDpadStep,
  playErrorTone,
  playModalClose,
  playModalOpen,
  playMuteToggle,
  playNavHover,
  playPlayStart,
  setUiSoundsEnabled,
} from './utils/tvSounds';

interface TabTheme {
  bgHex: string;
  canvasGradient: string;
  headerBg: string;
  glow: string;
  accentHex: string;
  activeClass: string;
}

const TAB_THEMES: Record<TvTab, TabTheme> = {
  cinema: {
    bgHex: '#170d33',
    canvasGradient: 'linear-gradient(135deg, #1d1042 0%, #12092a 55%, #1c1030 100%)',
    headerBg: 'rgba(20, 11, 46, 0.82)',
    glow: 'radial-gradient(circle at 15% 15%, rgba(139, 92, 246, 0.52), transparent 50%), radial-gradient(circle at 86% 80%, rgba(245, 158, 11, 0.26), transparent 48%)',
    accentHex: '#a855f7',
    activeClass:
      'bg-[#8b5cf6] text-white border-[#c4b5fd] shadow-[0_0_28px_rgba(139,92,246,0.65)]',
  },
  livetv: {
    bgHex: '#062638',
    canvasGradient: 'linear-gradient(135deg, #07334a 0%, #051d2e 55%, #072d3d 100%)',
    headerBg: 'rgba(6, 30, 46, 0.82)',
    glow: 'radial-gradient(circle at 18% 15%, rgba(6, 182, 212, 0.52), transparent 50%), radial-gradient(circle at 84% 80%, rgba(56, 189, 248, 0.28), transparent 48%)',
    accentHex: '#22d3ee',
    activeClass:
      'bg-[#06b6d4] text-slate-950 border-[#67e8f9] shadow-[0_0_28px_rgba(6,182,212,0.65)]',
  },
  streaming: {
    bgHex: '#360722',
    canvasGradient: 'linear-gradient(135deg, #4a0a2e 0%, #240417 55%, #3d0826 100%)',
    headerBg: 'rgba(42, 6, 26, 0.82)',
    glow: 'radial-gradient(circle at 18% 15%, rgba(236, 72, 153, 0.56), transparent 50%), radial-gradient(circle at 84% 80%, rgba(244, 114, 182, 0.28), transparent 48%)',
    accentHex: '#f472b6',
    activeClass:
      'bg-[#ec4899] text-white border-[#fbcfe8] shadow-[0_0_28px_rgba(236,72,153,0.68)]',
  },
  games: {
    bgHex: '#0c2407',
    canvasGradient: 'linear-gradient(135deg, #13380b 0%, #071704 55%, #11300a 100%)',
    headerBg: 'rgba(12, 34, 7, 0.84)',
    glow: 'radial-gradient(circle at 18% 15%, rgba(132, 204, 22, 0.54), transparent 50%), radial-gradient(circle at 84% 80%, rgba(163, 230, 53, 0.28), transparent 48%)',
    accentHex: '#a3e635',
    activeClass:
      'bg-[#84cc16] text-slate-950 border-[#d9f99d] shadow-[0_0_28px_rgba(132,204,22,0.68)]',
  },
  radio: {
    bgHex: '#2b0938',
    canvasGradient: 'linear-gradient(135deg, #3b0d4d 0%, #21072e 55%, #340b42 100%)',
    headerBg: 'rgba(38, 9, 50, 0.82)',
    glow: 'radial-gradient(circle at 16% 18%, rgba(217, 70, 239, 0.52), transparent 50%), radial-gradient(circle at 84% 80%, rgba(168, 85, 247, 0.30), transparent 48%)',
    accentHex: '#e879f9',
    activeClass:
      'bg-[#d946ef] text-slate-950 border-[#f5d0fe] shadow-[0_0_28px_rgba(217,70,239,0.65)]',
  },
  store: {
    bgHex: '#381205',
    canvasGradient: 'linear-gradient(135deg, #4a1806 0%, #260c03 55%, #3d1506 100%)',
    headerBg: 'rgba(42, 14, 4, 0.82)',
    glow: 'radial-gradient(circle at 18% 15%, rgba(249, 115, 22, 0.56), transparent 50%), radial-gradient(circle at 84% 80%, rgba(251, 146, 60, 0.30), transparent 48%)',
    accentHex: '#fb923c',
    activeClass:
      'bg-[#f97316] text-slate-950 border-[#fed7aa] shadow-[0_0_28px_rgba(249,115,22,0.68)]',
  },
  primfeed: {
    bgHex: '#062c21',
    canvasGradient: 'linear-gradient(135deg, #083d2e 0%, #042119 55%, #08362a 100%)',
    headerBg: 'rgba(6, 36, 27, 0.82)',
    glow: 'radial-gradient(circle at 18% 15%, rgba(16, 185, 129, 0.52), transparent 50%), radial-gradient(circle at 84% 80%, rgba(45, 212, 191, 0.28), transparent 48%)',
    accentHex: '#34d399',
    activeClass:
      'bg-[#10b981] text-slate-950 border-[#6ee7b7] shadow-[0_0_28px_rgba(16,185,129,0.65)]',
  },
  youtube: {
    bgHex: '#380911',
    canvasGradient: 'linear-gradient(135deg, #470c16 0%, #26060b 55%, #3d0b14 100%)',
    headerBg: 'rgba(42, 8, 14, 0.82)',
    glow: 'radial-gradient(circle at 18% 16%, rgba(239, 68, 68, 0.55), transparent 50%), radial-gradient(circle at 84% 80%, rgba(244, 63, 94, 0.28), transparent 48%)',
    accentHex: '#f87171',
    activeClass:
      'bg-[#ef4444] text-white border-[#fca5a5] shadow-[0_0_28px_rgba(239,68,68,0.65)]',
  },
  google: {
    bgHex: '#0b224a',
    canvasGradient: 'linear-gradient(135deg, #0e2e66 0%, #07193b 55%, #0c295c 100%)',
    headerBg: 'rgba(10, 26, 58, 0.82)',
    glow: 'radial-gradient(circle at 20% 15%, rgba(59, 130, 246, 0.55), transparent 50%), radial-gradient(circle at 84% 80%, rgba(56, 189, 248, 0.30), transparent 48%)',
    accentHex: '#60a5fa',
    activeClass:
      'bg-[#3b82f6] text-white border-[#93c5fd] shadow-[0_0_28px_rgba(59,130,246,0.65)]',
  },
  adult: {
    bgHex: '#331906',
    canvasGradient: 'linear-gradient(135deg, #452208 0%, #241104 55%, #3b1c07 100%)',
    headerBg: 'rgba(38, 19, 6, 0.82)',
    glow: 'radial-gradient(circle at 20% 15%, rgba(245, 158, 11, 0.52), transparent 50%), radial-gradient(circle at 84% 80%, rgba(249, 115, 22, 0.28), transparent 48%)',
    accentHex: '#fbbf24',
    activeClass:
      'bg-[#f59e0b] text-slate-950 border-[#fde68a] shadow-[0_0_28px_rgba(245,158,11,0.65)]',
  },
};

function readStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function loadInitialCatalog(): CatalogItem[] {
  const stored = readStoredJson<CatalogItem[] | null>(STORAGE_KEYS.CATALOG, null);
  const ilhaMigrationKey = 'migration-ilha-tesouro-2eps';
  if (!stored) {
    try {
      const curatedIds = [
        ...DEFAULT_CATALOG.filter((item) => !item.isSample).map((i) => i.id),
        ilhaMigrationKey,
      ];
      window.localStorage.setItem(STORAGE_KEYS.CATALOG_SEEDED_IDS, JSON.stringify(curatedIds));
    } catch {
      // Ignora erro de cota
    }
    return DEFAULT_CATALOG;
  }

  // Remove antiga entrada de pasta caso exista no localStorage para exibir apenas os episódios diretos
  const tbbtDefaultsById = new Map(
    DEFAULT_CATALOG.filter((item) => item.id.startsWith('curated-tbbt-')).map((item) => [
      item.id,
      item,
    ])
  );
  const seededIds = new Set(readStoredJson<string[]>(STORAGE_KEYS.CATALOG_SEEDED_IDS, []));
  const needsIlhaMigration = !seededIds.has(ilhaMigrationKey);

  const curatedCoverById = new Map(
    DEFAULT_CATALOG.filter((item) => item.id.startsWith('curated-ilha-tesouro-') && item.coverUrl).map(
      (item) => [item.id, item.coverUrl as string]
    )
  );

  let migratedCurated = false;
  const cleanedStored = stored
    .filter((item) => {
      if (item.id === 'curated-big-bang-theory') return false;
      if (needsIlhaMigration && item.title.trim().toLowerCase() === 'a ilha do tesouro') {
        return false;
      }
      return true;
    })
    .map((item) => {
      const target = tbbtDefaultsById.get(item.id);
      if (target && item.episodeTitle?.startsWith('Ep. ')) {
        migratedCurated = true;
        return {
          ...item,
          episode: target.episode,
          episodeTitle: target.episodeTitle,
        };
      }
      const defaultCover = curatedCoverById.get(item.id);
      if (defaultCover && !item.coverUrl) {
        migratedCurated = true;
        return {
          ...item,
          coverUrl: defaultCover,
        };
      }
      return item;
    });
  const hadOldOrMigratedIlha = cleanedStored.length !== stored.length;

  const existingIds = new Set(cleanedStored.map((item) => item.id));
  const newlyCurated = DEFAULT_CATALOG.filter(
    (item) => !item.isSample && !seededIds.has(item.id) && !existingIds.has(item.id)
  );

  if (newlyCurated.length > 0 || hadOldOrMigratedIlha || migratedCurated || needsIlhaMigration) {
    const nextSeeded = Array.from(
      new Set([...Array.from(seededIds), ...newlyCurated.map((item) => item.id), ilhaMigrationKey])
    );
    try {
      window.localStorage.setItem(STORAGE_KEYS.CATALOG_SEEDED_IDS, JSON.stringify(nextSeeded));
    } catch {
      // Ignora erro de cota
    }
    return [...newlyCurated, ...cleanedStored];
  }

  return cleanedStored;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TvTab>('cinema');
  const [navDirection, setNavDirection] = useState<'next' | 'prev'>('next');
  const [searchQuery, setSearchQuery] = useState('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMenuRendered, setIsMenuRendered] = useState(false);
  const [isMenuClosing, setIsMenuClosing] = useState(false);
  const [hoveredMenuId, setHoveredMenuId] = useState<TvTab | null>(null);

  useEffect(() => {
    if (isMenuOpen) {
      setIsMenuRendered(true);
      setIsMenuClosing(false);
      return;
    }
    if (!isMenuRendered) return;
    setIsMenuClosing(true);
    const timer = window.setTimeout(() => {
      setIsMenuRendered(false);
      setIsMenuClosing(false);
    }, 200);
    return () => window.clearTimeout(timer);
  }, [isMenuOpen, isMenuRendered]);

  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEYS.LANGUAGE);
      return saved === 'en' ? 'en' : 'pt';
    } catch {
      return 'pt';
    }
  });
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.LANGUAGE, language);
    } catch {
      // Ignora erro de cota
    }
  }, [language]);

  const t = TRANSLATIONS[language];
  const currentTheme = TAB_THEMES[activeTab];

  // Sons táteis da TV (Web Audio API)
  const [uiSounds, setUiSounds] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEYS.UI_SOUNDS);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  useEffect(() => {
    setUiSoundsEnabled(uiSounds);
    try {
      window.localStorage.setItem(STORAGE_KEYS.UI_SOUNDS, String(uiSounds));
    } catch {
      // Ignora erro de cota
    }
  }, [uiSounds]);

  // Relógio digital em tempo real
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Catálogo persistente (localStorage)
  const [catalog, setCatalog] = useState<CatalogItem[]>(loadInitialCatalog);
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.CATALOG, JSON.stringify(catalog));
    } catch {
      // Ignora erro de cota
    }
  }, [catalog]);

  // Estações customizadas persistentes
  const [customStations, setCustomStations] = useState<RadioStation[]>(() =>
    readStoredJson<RadioStation[]>(STORAGE_KEYS.RADIOS, [])
  );
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.RADIOS, JSON.stringify(customStations));
    } catch {
      // Ignora erro de cota
    }
  }, [customStations]);

  const allStations = useMemo(
    () => [...customStations, ...DEFAULT_RADIO_STATIONS],
    [customStations]
  );

  // PIN Admin
  const [adminPin, setAdminPin] = useState<string>(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEYS.ADMIN_PIN) || DEFAULT_ADMIN_PIN;
    } catch {
      return DEFAULT_ADMIN_PIN;
    }
  });
  const handleUpdatePin = (nextPin: string) => {
    setAdminPin(nextPin);
    try {
      window.localStorage.setItem(STORAGE_KEYS.ADMIN_PIN, nextPin);
    } catch {
      // Ignora erro de cota
    }
  };

  // Player de Áudio Persistente
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentStation, setCurrentStation] = useState<RadioStation | null>(
    () => allStations[0] ?? null
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState<number>(() => {
    const saved = readStoredJson<number>(STORAGE_KEYS.VOLUME, 0.75);
    return typeof saved === 'number' && saved >= 0 && saved <= 1 ? saved : 0.75;
  });
  const [isMuted, setIsMuted] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.VOLUME, JSON.stringify(volume));
    } catch {
      // Ignora erro de cota
    }
  }, [volume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = isMuted ? 0 : volume;
  }, [volume, isMuted]);

  const startPlayback = useCallback(
    async (station: RadioStation) => {
      const audio = audioRef.current;
      if (!audio) return;
      setAudioError(null);
      setCurrentStation(station);

      if (audio.src !== station.streamUrl) {
        audio.src = station.streamUrl;
        audio.load();
      }

      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
        playErrorTone();
        setAudioError(TRANSLATIONS[language].radio.streamLoadError(station.name));
      }
    },
    [language]
  );

  const handleTogglePlay = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;

    const target = currentStation ?? allStations[0];
    if (!target) return;

    if (isPlaying) {
      playBackAction();
      audio.pause();
      setIsPlaying(false);
    } else {
      playPlayStart();
      await startPlayback(target);
    }
  }, [currentStation, allStations, isPlaying, startPlayback]);

  const handleStepStation = useCallback(
    (delta: number) => {
      if (allStations.length === 0) return;
      const currentIndex = currentStation
        ? allStations.findIndex((s) => s.id === currentStation.id)
        : 0;
      const nextIndex = (currentIndex + delta + allStations.length) % allStations.length;
      const nextStation = allStations[nextIndex];
      if (nextStation) {
        playDpadStep(delta > 0 ? 'next' : 'prev');
        void startPlayback(nextStation);
      }
    },
    [allStations, currentStation, startPlayback]
  );

  const handleAddCustomStation = (station: Omit<RadioStation, 'id' | 'isCustom'>) => {
    const created: RadioStation = {
      ...station,
      id: `custom-${Date.now()}`,
      isCustom: true,
    };
    setCustomStations((prev) => [created, ...prev]);
    void startPlayback(created);
  };

  const handleDeleteCustomStation = (id: string) => {
    setCustomStations((prev) => prev.filter((s) => s.id !== id));
    if (currentStation?.id === id) {
      audioRef.current?.pause();
      setIsPlaying(false);
      setCurrentStation(DEFAULT_RADIO_STATIONS[0] ?? null);
    }
  };

  const [adultUnlocked, setAdultUnlocked] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [adminSeriesPreset, setAdminSeriesPreset] = useState<SeriesAdminPreset | null>(null);
  const [pendingRedirect, setPendingRedirect] = useState<PendingExternalRedirect | null>(null);

  // Sincronização em tempo real via Supabase (?tv=TV_UUID) + LSL HTTP-in
  const [tvUuid] = useState<string>(() => getTvUuidFromUrl());
  const hasExistingTvRowRef = useRef(false);
  const [tvRow, setTvRow] = useState<TvSyncRow>(() => ({
    tv_uuid: getTvUuidFromUrl(),
    mode: 'home',
    media_url: '',
    is_playing: false,
    video_time: 0,
  }));

  useEffect(() => {
    if (!tvUuid) return;
    let active = true;

    void fetchTvRow(tvUuid).then((initialRow) => {
      if (!active || !initialRow) return;
      hasExistingTvRowRef.current = true;
      setTvRow(initialRow);
    });

    const unsubscribe = subscribeTvRow(tvUuid, (updatedRow) => {
      if (!active) return;
      hasExistingTvRowRef.current = true;
      setTvRow((prev) => ({
        ...prev,
        ...updatedRow,
      }));
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [tvUuid]);

  const syncedMode = normalizeTvMode(tvRow.mode);

  const handleSyncPatch = useCallback(
    async (patch: TvSyncPatch) => {
      const nowIso = new Date().toISOString();
      setTvRow((prev) => ({
        ...prev,
        ...patch,
        updated_at: nowIso,
      }));

      if (!tvUuid) return;
      const saved = await writeTvState(tvUuid, patch, hasExistingTvRowRef.current);
      if (saved) {
        hasExistingTvRowRef.current = true;
        setTvRow(saved);
      }
    },
    [tvUuid]
  );

  const handleSyncYouTube = useCallback(
    (youtubeUrl: string) => {
      void handleSyncPatch({
        mode: 'youtube',
        media_url: youtubeUrl,
        is_playing: true,
        video_time: 0,
      });
    },
    [handleSyncPatch]
  );

  const handleSyncVideo = useCallback(
    async (videoUrl: string) => {
      await handleSyncPatch({
        mode: 'video',
        media_url: videoUrl,
        is_playing: true,
        video_time: 0,
      });
    },
    [handleSyncPatch]
  );

  const handleSyncGame = useCallback(
    async (embedUrl: string) => {
      await handleSyncPatch({
        mode: 'game',
        media_url: embedUrl || './re3.html',
        is_playing: true,
        video_time: 0,
      });
      if (tvRow.lsl_http_url) {
        await notifyLslPrim(tvRow.lsl_http_url, `${window.location.origin}/re3.html`);
      }
    },
    [handleSyncPatch, tvRow.lsl_http_url]
  );

  const handleActivateExternalUrl = useCallback(
    async (externalUrl: string) => {
      await handleSyncPatch({
        mode: 'external',
        media_url: externalUrl,
        is_playing: false,
        video_time: 0,
      });
      if (tvRow.lsl_http_url) {
        await notifyLslPrim(tvRow.lsl_http_url, externalUrl);
      }
    },
    [handleSyncPatch, tvRow.lsl_http_url]
  );

  const handleOpenExternalTarget = useCallback(
    (target: PendingExternalRedirect) => {
      if (tvUuid) {
        void handleActivateExternalUrl(target.url);
        return;
      }
      setPendingRedirect(target);
    },
    [tvUuid, handleActivateExternalUrl]
  );

  const handleReturnHome = useCallback(async () => {
    await handleSyncPatch({
      mode: 'home',
      media_url: '',
      is_playing: false,
      video_time: 0,
    });
    if (tvRow.lsl_http_url && tvUuid) {
      await notifyLslPrim(tvRow.lsl_http_url, `${window.location.origin}/?tv=${tvUuid}`);
    }
  }, [handleSyncPatch, tvRow.lsl_http_url, tvUuid]);

  const handleTopSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    if (
      activeTab !== 'cinema' &&
      activeTab !== 'radio' &&
      activeTab !== 'store' &&
      activeTab !== 'streaming' &&
      activeTab !== 'games'
    ) {
      const searchUrl = buildGoogleSearchUrl(searchQuery);
      if (tvUuid) {
        void handleActivateExternalUrl(searchUrl);
      } else {
        window.location.href = searchUrl;
      }
    }
  };

  const localeCode = language === 'pt' ? 'pt-BR' : 'en-US';
  const formattedTime = now.toLocaleTimeString(localeCode, {
    hour: '2-digit',
    minute: '2-digit',
  });
  const formattedDate = now.toLocaleDateString(localeCode, {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  });

  const navItems: {
    id: TvTab;
    label: string;
    description: string;
    icon: typeof Clapperboard;
  }[] = useMemo(
    () => [
      {
        id: 'cinema',
        label: t.tabs.cinema,
        description: t.cinema.subtitle,
        icon: Clapperboard,
      },
      {
        id: 'livetv',
        label: t.tabs.livetv,
        description: t.livetv.subtitle,
        icon: Tv,
      },
      {
        id: 'streaming',
        label: t.tabs.streaming,
        description: t.streaming.subtitle,
        icon: MonitorPlay,
      },
      {
        id: 'games',
        label: t.tabs.games,
        description: t.games.subtitle,
        icon: Gamepad2,
      },
      {
        id: 'radio',
        label: t.tabs.radio,
        description: t.radio.subtitle,
        icon: Radio,
      },
      {
        id: 'store',
        label: t.tabs.store,
        description: t.store.subtitle,
        icon: ShoppingBag,
      },
      {
        id: 'primfeed',
        label: t.tabs.primfeed,
        description: t.primfeed.subtitle,
        icon: Users,
      },
      {
        id: 'youtube',
        label: t.tabs.youtube,
        description: t.youtube.subtitle,
        icon: Youtube,
      },
      {
        id: 'google',
        label: t.tabs.google,
        description: t.google.subtitle,
        icon: Globe,
      },
      {
        id: 'adult',
        label: t.tabs.adult,
        description: t.adult.subtitle,
        icon: adultUnlocked ? Eye : EyeOff,
      },
    ],
    [t, adultUnlocked]
  );

  const selectChannel = useCallback(
    (nextTab: TvTab) => {
      if (nextTab !== activeTab) {
        const currentIdx = navItems.findIndex((item) => item.id === activeTab);
        const nextIdx = navItems.findIndex((item) => item.id === nextTab);
        setNavDirection(currentIdx !== -1 && nextIdx !== -1 && nextIdx < currentIdx ? 'prev' : 'next');
        playChannelSwitch();
        setActiveTab(nextTab);
      } else {
        playActionClick();
      }
    },
    [activeTab, navItems]
  );

  const stepChannel = useCallback(
    (delta: number) => {
      const idx = navItems.findIndex((item) => item.id === activeTab);
      const nextIdx = (idx + delta + navItems.length) % navItems.length;
      const next = navItems[nextIdx];
      if (next) {
        setNavDirection(delta < 0 ? 'prev' : 'next');
        playDpadStep(delta > 0 ? 'next' : 'prev');
        setActiveTab(next.id);
      }
    },
    [activeTab, navItems]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      if (e.key === 'Escape' && isMenuOpen) {
        playModalClose();
        setIsMenuOpen(false);
        setHoveredMenuId(null);
        return;
      }
      if (!isMenuOpen && !isAdminOpen && !pendingRedirect) {
        if (e.key === 'ArrowLeft') {
          stepChannel(-1);
        } else if (e.key === 'ArrowRight') {
          stepChannel(1);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMenuOpen, isAdminOpen, pendingRedirect, stepChannel]);

  return (
    <div
      className="min-h-screen lg:h-screen w-full lg:overflow-hidden flex flex-col text-slate-100 relative transition-all duration-500"
      style={{
        backgroundColor: currentTheme.bgHex,
        backgroundImage: currentTheme.canvasGradient,
      }}
    >
      {/* Iluminação Ambilight Dinâmica por Aba */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 tv-ambient-orb transition-all duration-700"
        style={{ background: currentTheme.glow }}
      />

      {/* Elemento <audio> persistente fora das abas */}
      <audio
        ref={audioRef}
        preload="none"
        onError={() => {
          setIsPlaying(false);
          if (currentStation) {
            setAudioError(TRANSLATIONS[language].radio.streamLoadError(currentStation.name));
          }
        }}
      />

      {/* Header em 2 Camadas Zero-Overflow */}
      <header
        className="relative z-20 shrink-0 border-b border-white/10 backdrop-blur-2xl transition-colors duration-500"
        style={{ backgroundColor: currentTheme.headerBg }}
      >
        {/* Camada 1: Sistema */}
        <div className="px-4 sm:px-6 h-[56px] flex items-center justify-between gap-3 border-b border-white/[0.06]">
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onMouseEnter={playNavHover}
              onClick={() => {
                playModalOpen();
                setIsMenuOpen(true);
              }}
              className="tv-tile flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/15 text-sm sm:text-base font-bold text-white cursor-pointer whitespace-nowrap"
            >
              <LayoutGrid className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: currentTheme.accentHex }} />
              <span>{t.header.menuBtn}</span>
            </button>

            <NexusLogo accentHex={currentTheme.accentHex} />

            {(tvUuid || syncedMode !== 'home') && (
              <button
                type="button"
                onMouseEnter={playNavHover}
                onClick={() => {
                  playBackAction();
                  void handleReturnHome();
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                  syncedMode !== 'home'
                    ? 'bg-[#8b5cf6] border-[#c4b5fd] text-white shadow-[0_0_20px_rgba(139,92,246,0.55)]'
                    : 'bg-white/[0.06] hover:bg-white/[0.14] border-white/15 text-slate-200'
                }`}
              >
                <Home className="w-4 h-4" />
                <span>{t.header.homeSmartTvBtn}</span>
              </button>
            )}
          </div>

          <form
            onSubmit={handleTopSearchSubmit}
            className="flex-1 max-w-md flex items-center gap-1.5"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.header.searchPlaceholder}
                className="w-full pl-9 pr-8 py-1.5 rounded-xl bg-black/40 border border-white/12 text-sm sm:text-base text-white placeholder:text-slate-400 focus:outline-none focus:border-white/40 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={t.header.clearSearch}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {searchQuery.trim() && (
              <button
                type="button"
                onClick={() => {
                  const searchUrl = buildGoogleSearchUrl(searchQuery);
                  if (tvUuid) {
                    void handleActivateExternalUrl(searchUrl);
                  } else {
                    window.location.href = searchUrl;
                  }
                }}
                className="px-3 py-1.5 rounded-xl bg-blue-500 hover:bg-blue-400 text-slate-950 font-bold text-sm whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.header.googleBtn}
              </button>
            )}
          </form>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Toggle de Sons da Interface (Web Audio API) */}
            <button
              type="button"
              onClick={() => {
                const next = !uiSounds;
                setUiSounds(next);
                setUiSoundsEnabled(next);
                if (next) playActionClick();
              }}
              title={uiSounds ? t.header.uiSoundsOn : t.header.uiSoundsOff}
              aria-label={uiSounds ? t.header.uiSoundsOn : t.header.uiSoundsOff}
              className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                uiSounds
                  ? 'bg-white/[0.08] hover:bg-white/[0.16] border-white/15 text-white'
                  : 'bg-black/30 hover:bg-white/[0.08] border-white/10 text-slate-400'
              }`}
            >
              {uiSounds ? (
                <Volume2 className="w-4 h-4" style={{ color: currentTheme.accentHex }} />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>

            <div
              role="group"
              aria-label={t.header.languageLabel}
              className="flex items-center p-0.5 rounded-xl bg-white/[0.06] border border-white/12 shrink-0"
            >
              <button
                type="button"
                onClick={() => {
                  playActionClick();
                  setLanguage('pt');
                }}
                className={`px-2.5 py-1 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                  language === 'pt'
                    ? 'bg-white text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                PT
              </button>
              <button
                type="button"
                onClick={() => {
                  playActionClick();
                  setLanguage('en');
                }}
                className={`px-2.5 py-1 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                  language === 'en'
                    ? 'bg-white text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                EN
              </button>
            </div>

            <div className="hidden md:flex flex-col items-end leading-tight px-1">
              <span className="font-mono-tabular text-base font-bold text-white">
                {formattedTime}
              </span>
              <span className="text-[11px] font-medium text-slate-400 capitalize">
                {formattedDate}
              </span>
            </div>

            <button
              type="button"
              onMouseEnter={playNavHover}
              onClick={() => {
                playModalOpen();
                setAdminSeriesPreset(null);
                setIsAdminOpen(true);
              }}
              title={t.header.adminBtn}
              aria-label={t.header.adminBtn}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.15] border border-white/12 text-sm sm:text-base font-semibold text-white transition-colors shrink-0 cursor-pointer"
            >
              <Settings className="w-4 h-4 sm:w-5 sm:h-5 text-[#f59e0b]" />
              <span className="hidden lg:inline">{t.header.adminBtn}</span>
            </button>
          </div>
        </div>

        {/* Camada 2: Dock de 7 Canais Separados */}
        <div className="px-4 sm:px-6 py-2 flex items-center gap-2">
          <button
            type="button"
            onMouseEnter={playNavHover}
            onClick={() => stepChannel(-1)}
            aria-label="Canal anterior"
            className="hidden sm:flex w-10 h-10 rounded-xl bg-white/[0.05] hover:bg-white/[0.14] border border-white/10 items-center justify-center text-slate-300 hover:text-white shrink-0 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <nav
            aria-label="Canais da Smart TV"
            className="flex-1 grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-10 gap-1.5"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              const theme = TAB_THEMES[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={playNavHover}
                  onClick={() => selectChannel(item.id)}
                  className={`tv-tab-btn min-h-[44px] px-2.5 py-2 rounded-xl border flex items-center justify-center gap-1.5 text-xs sm:text-sm xl:text-base font-semibold whitespace-nowrap cursor-pointer ${
                    isActive
                      ? theme.activeClass
                      : 'bg-white/[0.04] hover:bg-white/[0.1] border-white/10 text-slate-200 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onMouseEnter={playNavHover}
            onClick={() => stepChannel(1)}
            aria-label="Próximo canal"
            className="hidden sm:flex w-10 h-10 rounded-xl bg-white/[0.05] hover:bg-white/[0.14] border border-white/10 items-center justify-center text-slate-300 hover:text-white shrink-0 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Palco Principal */}
      <main className="relative z-10 flex-1 min-h-0 px-4 sm:px-6 py-4 lg:overflow-hidden">
        {syncedMode !== 'home' ? (
          <div key={`sync-${syncedMode}`} className="h-full min-h-0 tv-stage-enter">
            <UnifiedSyncPlayer
              tvState={tvRow}
              activeMode={syncedMode}
              onSyncPatch={handleSyncPatch}
              onActivateExternal={handleActivateExternalUrl}
              onReturnHome={handleReturnHome}
              t={t.syncPlayer}
            />
          </div>
        ) : (
          <div
            key={activeTab}
            className={`h-full min-h-0 ${
              navDirection === 'prev' ? 'tv-stage-enter-prev' : 'tv-stage-enter'
            }`}
          >
            {activeTab === 'cinema' && (
              <CinemaTab
                catalog={catalog}
                searchQuery={searchQuery}
                onOpenAdmin={() => {
                  setAdminSeriesPreset(null);
                  setIsAdminOpen(true);
                }}
                onOpenAdminWithSeries={(preset) => {
                  setAdminSeriesPreset(preset);
                  setIsAdminOpen(true);
                }}
                onSyncVideo={tvUuid ? handleSyncVideo : undefined}
                t={t.cinema}
              />
            )}

            {activeTab === 'livetv' && (
              <LiveTvTab onOpenExternal={handleOpenExternalTarget} t={t.livetv} />
            )}

            {activeTab === 'streaming' && (
              <StreamingTab
                searchQuery={searchQuery}
                onOpenExternal={handleOpenExternalTarget}
                t={t.streaming}
              />
            )}

            {activeTab === 'games' && (
              <GamesTab
                searchQuery={searchQuery}
                onSyncGame={tvUuid ? handleSyncGame : undefined}
                t={t.games}
              />
            )}

            {activeTab === 'radio' && (
              <RadioTab
                stations={allStations}
                currentStation={currentStation}
                isPlaying={isPlaying}
                audioError={audioError}
                searchQuery={searchQuery}
                onSelectStation={(station) => void startPlayback(station)}
                onTogglePlay={() => void handleTogglePlay()}
                onAddCustomStation={handleAddCustomStation}
                onDeleteCustomStation={handleDeleteCustomStation}
                t={t.radio}
              />
            )}

            {activeTab === 'store' && (
              <StoreTab
                searchQuery={searchQuery}
                onOpenExternal={handleOpenExternalTarget}
                t={t.store}
              />
            )}

            {activeTab === 'primfeed' && (
              <PrimfeedTab onOpenExternal={handleOpenExternalTarget} t={t.primfeed} />
            )}

            {activeTab === 'youtube' && (
              <YouTubeTab
                onOpenExternal={handleOpenExternalTarget}
                onSyncYouTube={tvUuid ? handleSyncYouTube : undefined}
                t={t.youtube}
              />
            )}

            {activeTab === 'google' && (
              <GoogleTab onOpenExternal={handleOpenExternalTarget} t={t.google} />
            )}

            {activeTab === 'adult' && (
              <AdultTab
                isUnlocked={adultUnlocked}
                onUnlock={() => setAdultUnlocked(true)}
                onLock={() => setAdultUnlocked(false)}
                onOpenExternal={handleOpenExternalTarget}
                t={t.adult}
              />
            )}
          </div>
        )}
      </main>

      {/* Dock de Áudio Persistente */}
      <PersistentRadioBar
        currentStation={currentStation}
        isPlaying={isPlaying}
        volume={volume}
        isMuted={isMuted}
        onTogglePlay={() => void handleTogglePlay()}
        onPrevStation={() => handleStepStation(-1)}
        onNextStation={() => handleStepStation(1)}
        onChangeVolume={(val) => {
          setVolume(val);
          if (val > 0 && isMuted) setIsMuted(false);
        }}
        onToggleMute={() =>
          setIsMuted((prev) => {
            const next = !prev;
            playMuteToggle(next);
            return next;
          })
        }
        onOpenRadioTab={() => setActiveTab('radio')}
        t={t.radio}
        themeBg={currentTheme.headerBg}
        accentHex={currentTheme.accentHex}
      />

      {/* Quick TV App Launcher Overlay */}
      {isMenuRendered && (() => {
        const focusedMenuTheme = TAB_THEMES[hoveredMenuId ?? activeTab];
        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t.header.menuTitle}
            className={`fixed inset-0 z-50 bg-[#06060d]/88 backdrop-blur-2xl flex items-center justify-center p-4 sm:p-8 ${
              isMenuClosing ? 'tv-backdrop-exit pointer-events-none' : 'tv-backdrop-enter'
            }`}
          >
            <div
              className={`${
                isMenuClosing ? 'tv-modal-exit' : 'tv-modal-enter'
              } relative overflow-hidden w-full max-w-6xl tv-glass-elevated rounded-3xl p-6 sm:p-8 flex flex-col gap-6 border max-h-[90vh] overflow-y-auto tv-scroll transition-colors duration-300`}
              style={{
                borderColor: hoveredMenuId
                  ? `${focusedMenuTheme.accentHex}70`
                  : 'rgba(255,255,255,0.16)',
                boxShadow: `0 28px 80px rgba(0,0,0,0.75), 0 0 48px ${focusedMenuTheme.accentHex}28, inset 0 1px 0 rgba(255,255,255,0.2)`,
              }}
            >
              {/* Halo luminoso reativo no topo e fundo do painel */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                style={{
                  background: `radial-gradient(circle at 12% 8%, ${focusedMenuTheme.accentHex}26, transparent 48%), radial-gradient(circle at 88% 92%, ${focusedMenuTheme.accentHex}18, transparent 45%)`,
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] transition-all duration-300"
                style={{
                  background: `linear-gradient(90deg, transparent 0%, ${focusedMenuTheme.accentHex} 50%, transparent 100%)`,
                  boxShadow: `0 0 22px ${focusedMenuTheme.accentHex}`,
                }}
              />

              <div className="relative z-10 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div
                    className="w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 transition-all duration-300"
                    style={{
                      backgroundColor: `${focusedMenuTheme.accentHex}24`,
                      borderColor: `${focusedMenuTheme.accentHex}70`,
                      color: focusedMenuTheme.accentHex,
                      boxShadow: `0 0 22px ${focusedMenuTheme.accentHex}44`,
                    }}
                  >
                    <LayoutGrid className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                      {t.header.menuTitle}
                    </h2>
                    <p className="text-sm sm:text-base text-slate-300/85">
                      {t.header.menuSubtitle}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onMouseEnter={playNavHover}
                  onClick={() => {
                    playModalClose();
                    setIsMenuOpen(false);
                    setHoveredMenuId(null);
                  }}
                  aria-label={t.header.closeMenu}
                  className="px-4 py-2.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.15] border border-white/15 hover:border-white/30 text-base font-semibold text-white flex items-center gap-2 cursor-pointer shrink-0 transition-all duration-200 hover:-translate-y-0.5"
                >
                  <X className="w-5 h-5" />
                  <span className="hidden sm:inline">{t.header.closeMenu}</span>
                </button>
              </div>

              <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  const isLit = hoveredMenuId === item.id;
                  const isHighlighted = isLit || isActive;
                  const theme = TAB_THEMES[item.id];
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => {
                        setHoveredMenuId(item.id);
                        playNavHover();
                      }}
                      onMouseLeave={() =>
                        setHoveredMenuId((prev) => (prev === item.id ? null : prev))
                      }
                      onFocus={() => setHoveredMenuId(item.id)}
                      onBlur={() =>
                        setHoveredMenuId((prev) => (prev === item.id ? null : prev))
                      }
                      onClick={() => {
                        selectChannel(item.id);
                        setIsMenuOpen(false);
                        setHoveredMenuId(null);
                      }}
                      className={`group relative overflow-hidden text-left rounded-2xl p-5 border flex flex-col justify-between gap-4 min-h-[152px] cursor-pointer transition-all duration-200 ${
                        isLit
                          ? '-translate-y-1.5 scale-[1.022]'
                          : isActive
                            ? '-translate-y-0.5'
                            : ''
                      }`}
                      style={{
                        background: isLit
                          ? `radial-gradient(circle at 18% 18%, ${theme.accentHex}38, transparent 62%), linear-gradient(145deg, ${theme.bgHex}f2, rgba(10, 12, 24, 0.96))`
                          : isActive
                            ? `radial-gradient(circle at 18% 18%, ${theme.accentHex}28, transparent 60%), linear-gradient(145deg, ${theme.bgHex}e6, rgba(10, 12, 24, 0.94))`
                            : `linear-gradient(145deg, ${theme.bgHex}cc, rgba(10, 12, 24, 0.88))`,
                        borderColor: isLit
                          ? theme.accentHex
                          : isActive
                            ? `${theme.accentHex}cc`
                            : 'rgba(255,255,255,0.12)',
                        boxShadow: isLit
                          ? `0 0 34px ${theme.accentHex}62, 0 16px 30px -10px ${theme.accentHex}50, inset 0 0 28px ${theme.accentHex}22, inset 0 1px 0 rgba(255,255,255,0.28)`
                          : isActive
                            ? `0 0 24px ${theme.accentHex}38, inset 0 0 20px ${theme.accentHex}18, inset 0 1px 0 rgba(255,255,255,0.18)`
                            : 'inset 0 1px 0 rgba(255,255,255,0.08)',
                      }}
                    >
                      {/* Feixe de luz superior na cor do canal */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 h-1 transition-opacity duration-200"
                        style={{
                          opacity: isHighlighted ? 1 : 0,
                          background: `linear-gradient(90deg, transparent 0%, ${theme.accentHex} 50%, transparent 100%)`,
                          boxShadow: `0 0 18px ${theme.accentHex}`,
                        }}
                      />

                      <div className="relative z-10 flex items-start justify-between gap-3">
                        <div
                          className={`w-12 h-12 rounded-xl flex items-center justify-center border transition-all duration-200 ${
                            isLit ? 'scale-110' : ''
                          }`}
                          style={{
                            backgroundColor: isLit
                              ? `${theme.accentHex}44`
                              : `${theme.accentHex}26`,
                            borderColor: isHighlighted
                              ? theme.accentHex
                              : 'rgba(255,255,255,0.16)',
                            color: isLit ? '#ffffff' : theme.accentHex,
                            boxShadow: isLit
                              ? `0 0 24px ${theme.accentHex}85`
                              : isActive
                                ? `0 0 14px ${theme.accentHex}44`
                                : undefined,
                          }}
                        >
                          <Icon className="w-6 h-6" />
                        </div>

                        <div
                          className="w-8 h-8 rounded-lg border flex items-center justify-center transition-all duration-200"
                          style={
                            isLit
                              ? {
                                  backgroundColor: `${theme.accentHex}38`,
                                  borderColor: theme.accentHex,
                                  color: '#ffffff',
                                  boxShadow: `0 0 16px ${theme.accentHex}66`,
                                }
                              : isActive
                                ? {
                                    backgroundColor: `${theme.accentHex}26`,
                                    borderColor: `${theme.accentHex}88`,
                                    color: theme.accentHex,
                                  }
                                : {
                                    backgroundColor: 'rgba(255,255,255,0.04)',
                                    borderColor: 'rgba(255,255,255,0.1)',
                                    color: 'rgba(148,163,184,0.7)',
                                  }
                          }
                        >
                          <ArrowUpRight
                            className="w-4 h-4 transition-transform duration-200"
                            style={{
                              transform: isLit ? 'translate(1px, -1px)' : undefined,
                            }}
                          />
                        </div>
                      </div>

                      <div className="relative z-10">
                        <h3 className="font-display text-xl font-bold text-white tracking-tight transition-colors">
                          {item.label}
                        </h3>
                        <p className="text-sm text-slate-300/90 line-clamp-2 mt-1 leading-snug">
                          {item.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Modal Admin */}
      <AdminCatalogModal
        isOpen={isAdminOpen}
        onClose={() => {
          playModalClose();
          setIsAdminOpen(false);
          setAdminSeriesPreset(null);
        }}
        catalog={catalog}
        adminPin={adminPin}
        onUpdateCatalog={setCatalog}
        onRestoreDefaults={() => setCatalog(DEFAULT_CATALOG)}
        onUpdatePin={handleUpdatePin}
        seriesPreset={adminSeriesPreset}
        t={t.admin}
        categoriesT={t.cinema.categories}
      />

      {/* Modal MOAP Casinha (Home) */}
      <ExternalLaunchModal
        target={pendingRedirect}
        onCancel={() => {
          playModalClose();
          setPendingRedirect(null);
        }}
        t={t.externalModal}
      />
    </div>
  );
}
