export interface SupabaseHealthDetail {
  online: boolean;
  reason?: 'missing_env' | 'invalid_key' | 'unreachable';
  status?: number;
}

let cachedDetail: SupabaseHealthDetail | null = null;
let lastCheckTime = 0;
const CACHE_TTL_MS = 15000; // Cache connection status for 15 seconds

export function resetSupabaseHealthCache() {
  cachedDetail = null;
  lastCheckTime = 0;
}

export async function getSupabaseHealthDetail(): Promise<SupabaseHealthDetail> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (
    !url ||
    url.includes('placeholder-url') ||
    url.includes('your-project') ||
    !anonKey ||
    anonKey.includes('placeholder-anon-key')
  ) {
    return { online: false, reason: 'missing_env' };
  }

  const now = performance.now();
  if (cachedDetail !== null && now - lastCheckTime < CACHE_TTL_MS) {
    return cachedDetail;
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2500);

    // Only legacy JWT keys (eyJ...) should be sent as Bearer tokens.
    // Modern sb_publishable_ keys must only be sent in the apikey header.
    const headers: Record<string, string> = {
      apikey: anonKey,
    };
    if (anonKey.startsWith('eyJ')) {
      headers.Authorization = `Bearer ${anonKey}`;
    }

    const res = await fetch(`${url.replace(/\/$/, '')}/auth/v1/settings`, {
      method: 'GET',
      headers,
      signal: controller.signal,
    }).finally(() => clearTimeout(timeout));

    if (res.ok) {
      cachedDetail = { online: true, status: res.status };
    } else if (res.status === 401 || res.status === 403) {
      cachedDetail = { online: false, reason: 'invalid_key', status: res.status };
    } else {
      cachedDetail = { online: false, reason: 'unreachable', status: res.status };
    }
  } catch {
    cachedDetail = { online: false, reason: 'unreachable' };
  }

  lastCheckTime = now;
  return cachedDetail;
}

export async function isSupabaseAvailable(): Promise<boolean> {
  const detail = await getSupabaseHealthDetail();
  return detail.online;
}
