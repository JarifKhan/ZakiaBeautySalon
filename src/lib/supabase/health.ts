let isOnline: boolean | null = null;
let lastCheckTime = 0;
const CACHE_TTL_MS = 15000; // Cache connection status for 15 seconds

export function resetSupabaseHealthCache() {
  isOnline = null;
  lastCheckTime = 0;
}

export async function isSupabaseAvailable(): Promise<boolean> {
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
    return false;
  }

  const now = performance.now();
  if (isOnline !== null && now - lastCheckTime < CACHE_TTL_MS) {
    return isOnline;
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

    // Only 2xx confirms both network reachability AND a valid API key.
    isOnline = res.ok;
  } catch {
    isOnline = false;
  }

  lastCheckTime = now;
  return isOnline;
}
