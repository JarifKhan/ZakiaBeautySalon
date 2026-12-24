import { createClient as createSupabaseClient } from '@supabase/supabase-js';

const LOCAL_DEMO_SERVICE_KEY_FRAGMENT = 'c3VwYWJhc2UtZGVtbyI'; // base64("supabase-demo")

export function getSupabaseAdminKey(): string | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const key =
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    '';

  if (!key || key.includes('placeholder') || key.length < 20) {
    return null;
  }

  // Prevent accidentally sending the local CLI demo key from .env to a hosted Supabase project
  const isRemoteUrl = url.startsWith('https://');
  if (isRemoteUrl && key.includes(LOCAL_DEMO_SERVICE_KEY_FRAGMENT)) {
    return null;
  }

  return key;
}

export function hasValidAdminKey(): boolean {
  return Boolean(getSupabaseAdminKey());
}

export function createAdminClient() {
  const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder-url.supabase.co';
  const adminKey = getSupabaseAdminKey() || 'placeholder-service-role-key';

  return createSupabaseClient(supabaseUrl, adminKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
