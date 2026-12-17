import type { EpisodeFeedItem } from '../types/tv';

export const DRIVE_PUBLIC_API_KEY = 'AIzaSyAYZ-acIesnyN86RBD71N2qHjrP90wvnFE';
const DRIVE_NAMES_CACHE_KEY = 'nexus_tv_drive_names_v1';

const memoryNameCache = new Map<string, string>();
let localCacheHydrated = false;
let episodesFeedCache: EpisodeFeedItem[] | null = null;

function hydrateLocalNameCache(): void {
  if (localCacheHydrated || typeof window === 'undefined') return;
  localCacheHydrated = true;
  try {
    const raw = window.localStorage.getItem(DRIVE_NAMES_CACHE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (parsed && typeof parsed === 'object') {
      for (const [key, val] of Object.entries(parsed)) {
        if (typeof val === 'string' && val.trim()) {
          memoryNameCache.set(key, val);
        }
      }
    }
  } catch {
    // Ignora erro de localStorage
  }
}

function persistNameCache(): void {
  if (typeof window === 'undefined') return;
  try {
    const obj: Record<string, string> = {};
    memoryNameCache.forEach((value, key) => {
      obj[key] = value;
    });
    window.localStorage.setItem(DRIVE_NAMES_CACHE_KEY, JSON.stringify(obj));
  } catch {
    // Ignora erro de cota
  }
}

export function cleanDriveFileName(rawName: string): string {
  return rawName
    .trim()
    .replace(/\.(mp4|mkv|avi|mov|webm|m4v|flv|wmv)$/i, '')
    .trim();
}

export function extractDriveFileIdFromMediaUrl(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;

  const v3Match = trimmed.match(/googleapis\.com\/drive\/v3\/files\/([a-zA-Z0-9_-]+)/i);
  if (v3Match?.[1]) return v3Match[1];

  const driveMatch = trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i);
  if (driveMatch?.[1]) return driveMatch[1];

  return null;
}

export function getCachedDriveFileName(fileId: string): string | null {
  hydrateLocalNameCache();
  return memoryNameCache.get(fileId) ?? null;
}

export async function fetchDriveFileName(
  fileId: string,
  signal?: AbortSignal
): Promise<string | null> {
  const cleanId = fileId.trim();
  if (!cleanId) return null;

  hydrateLocalNameCache();
  const cached = memoryNameCache.get(cleanId);
  if (cached) return cached;

  try {
    const endpoint = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
      cleanId
    )}?fields=name&key=${encodeURIComponent(DRIVE_PUBLIC_API_KEY)}`;
    const response = await fetch(endpoint, { signal });
    if (!response.ok) return null;
    const data = (await response.json()) as { name?: unknown };
    if (typeof data.name !== 'string' || !data.name.trim()) return null;

    const formatted = cleanDriveFileName(data.name);
    if (formatted) {
      memoryNameCache.set(cleanId, formatted);
      persistNameCache();
      return formatted;
    }
    return null;
  } catch {
    return null;
  }
}

export async function loadEpisodesFeed(signal?: AbortSignal): Promise<EpisodeFeedItem[]> {
  if (episodesFeedCache && episodesFeedCache.length > 0) {
    return episodesFeedCache;
  }
  const response = await fetch('./episodes.json', { signal, cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  const parsed = (await response.json()) as unknown;
  if (!Array.isArray(parsed)) {
    throw new Error('episodes.json invalid');
  }
  const valid: EpisodeFeedItem[] = [];
  for (const entry of parsed) {
    if (!entry || typeof entry !== 'object') continue;
    const raw = entry as Partial<EpisodeFeedItem>;
    if (typeof raw.title !== 'string' || typeof raw.url !== 'string') continue;
    const derivedId =
      typeof raw.id === 'string' && raw.id.trim()
        ? raw.id.trim()
        : extractDriveFileIdFromMediaUrl(raw.url) || raw.url;
    valid.push({
      id: derivedId,
      series: typeof raw.series === 'string' && raw.series.trim() ? raw.series.trim() : undefined,
      title: raw.title,
      type: typeof raw.type === 'string' ? raw.type : 'video',
      url: raw.url,
    });
  }
  episodesFeedCache = valid;
  return valid;
}
