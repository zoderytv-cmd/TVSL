export const SUPABASE_URL = 'https://zfcmugtdymqveripvisc.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_imefpdxUbqTiwEHVwBfrag_9pMMf6j7';
export const TVS_TABLE = 'tvs';

export type TvSyncMode = 'home' | 'youtube' | 'video' | 'game' | 'external';

export interface TvSyncRow {
  tv_uuid: string;
  owner_uuid?: string | null;
  lsl_http_url?: string | null;
  mode: TvSyncMode | string | null;
  media_url?: string | null;
  is_playing?: boolean | null;
  video_time?: number | null;
  updated_at?: string | null;
}

export interface TvSyncPatch {
  mode?: TvSyncMode;
  media_url?: string;
  is_playing?: boolean;
  video_time?: number;
}

interface SupabaseRealtimeFilter {
  event: '*' | 'INSERT' | 'UPDATE' | 'DELETE';
  schema: string;
  table: string;
  filter?: string;
}

interface SupabaseRealtimeChannel {
  on: (
    type: 'postgres_changes',
    filter: SupabaseRealtimeFilter,
    callback: (payload: { new?: TvSyncRow; old?: TvSyncRow }) => void
  ) => SupabaseRealtimeChannel;
  subscribe: (callback?: (status: string) => void) => SupabaseRealtimeChannel;
  unsubscribe: () => Promise<unknown>;
}

interface SupabaseQueryBuilder {
  select: (columns?: string) => {
    eq: (
      column: string,
      value: string
    ) => {
      maybeSingle: () => Promise<{ data: TvSyncRow | null; error: unknown }>;
    };
  };
  update: (values: Record<string, unknown>) => {
    eq: (
      column: string,
      value: string
    ) => {
      select: (columns?: string) => {
        maybeSingle: () => Promise<{ data: TvSyncRow | null; error: unknown }>;
      };
    };
  };
  upsert: (
    values: Record<string, unknown>,
    options?: { onConflict?: string }
  ) => {
    select: (columns?: string) => {
      maybeSingle: () => Promise<{ data: TvSyncRow | null; error: unknown }>;
    };
  };
}

interface SupabaseClientLike {
  from: (table: string) => SupabaseQueryBuilder;
  channel: (name: string) => SupabaseRealtimeChannel;
  removeChannel: (channel: SupabaseRealtimeChannel) => Promise<unknown>;
}

declare global {
  interface Window {
    supabase?: {
      createClient: (url: string, key: string) => SupabaseClientLike;
    };
  }
}

let cachedClient: SupabaseClientLike | null = null;

export function getTvUuidFromUrl(): string {
  if (typeof window === 'undefined') return '';
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get('tv')?.trim() ?? '';
  } catch {
    return '';
  }
}

export function normalizeTvMode(mode: string | null | undefined): TvSyncMode {
  if (mode === 'youtube' || mode === 'video' || mode === 'game' || mode === 'external') {
    return mode;
  }
  return 'home';
}

export function getSupabaseClient(): SupabaseClientLike | null {
  if (typeof window === 'undefined') return null;
  if (cachedClient) return cachedClient;
  const sdk = window.supabase;
  if (!sdk || typeof sdk.createClient !== 'function') return null;
  cachedClient = sdk.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
  return cachedClient;
}

export async function fetchTvRow(tvUuid: string): Promise<TvSyncRow | null> {
  const client = getSupabaseClient();
  if (!client || !tvUuid) return null;
  try {
    const { data, error } = await client
      .from(TVS_TABLE)
      .select('*')
      .eq('tv_uuid', tvUuid)
      .maybeSingle();
    if (error) return null;
    return data ?? null;
  } catch {
    return null;
  }
}

export async function writeTvState(
  tvUuid: string,
  patch: TvSyncPatch,
  hasExistingRow: boolean
): Promise<TvSyncRow | null> {
  const client = getSupabaseClient();
  if (!client || !tvUuid) return null;

  const payload: Record<string, unknown> = {
    ...patch,
    updated_at: new Date().toISOString(),
  };

  try {
    if (hasExistingRow) {
      const { data, error } = await client
        .from(TVS_TABLE)
        .update(payload)
        .eq('tv_uuid', tvUuid)
        .select('*')
        .maybeSingle();
      if (!error && data) return data;
    }

    const { data, error } = await client
      .from(TVS_TABLE)
      .upsert({ tv_uuid: tvUuid, ...payload }, { onConflict: 'tv_uuid' })
      .select('*')
      .maybeSingle();

    if (error) return null;
    return data ?? null;
  } catch {
    return null;
  }
}

export function subscribeTvRow(
  tvUuid: string,
  onRowUpdate: (row: TvSyncRow) => void,
  onStatusChange?: (connected: boolean) => void
): () => void {
  const client = getSupabaseClient();
  if (!client || !tvUuid) return () => {};

  const channel = client
    .channel(`tvs-sync-${tvUuid}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: TVS_TABLE,
        filter: `tv_uuid=eq.${tvUuid}`,
      },
      (payload) => {
        if (payload.new && payload.new.tv_uuid === tvUuid) {
          onRowUpdate(payload.new);
        }
      }
    )
    .subscribe((status) => {
      onStatusChange?.(status === 'SUBSCRIBED');
    });

  return () => {
    void client.removeChannel(channel);
  };
}

export async function notifyLslPrim(
  lslHttpUrl: string | null | undefined,
  targetUrl: string
): Promise<boolean> {
  const endpoint = lslHttpUrl?.trim();
  if (!endpoint) return false;

  const body = `url=${encodeURIComponent(targetUrl)}`;
  try {
    await fetch(endpoint, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body,
    });
    return true;
  } catch {
    return false;
  }
}
