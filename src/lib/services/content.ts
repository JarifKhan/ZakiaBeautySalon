import fs from 'fs/promises';
import path from 'path';
import {
  DEFAULT_STOREFRONT_CONTENT,
  type StorefrontContent,
} from '@/types/content';
import { isSupabaseAvailable } from '@/lib/supabase/health';
import { createAdminClient, hasValidAdminKey } from '@/lib/supabase/admin';
import { createClient as createServerClient } from '@/lib/supabase/server';

const CONTENT_FILE = path.join(process.cwd(), 'src', 'lib', 'data', 'storefront-content.json');
const CONTENT_ROW_ID = 'default';

function mergeWithDefaults(partial: Partial<StorefrontContent> | null): StorefrontContent {
  if (!partial || typeof partial !== 'object') {
    return structuredClone(DEFAULT_STOREFRONT_CONTENT);
  }

  return {
    announcement: {
      ...DEFAULT_STOREFRONT_CONTENT.announcement,
      ...(partial.announcement || {}),
    },
    heroSearchStrip: {
      ...DEFAULT_STOREFRONT_CONTENT.heroSearchStrip,
      ...(partial.heroSearchStrip || {}),
    },
    hero: {
      ...DEFAULT_STOREFRONT_CONTENT.hero,
      ...(partial.hero || {}),
    },
    circleSection: {
      ...DEFAULT_STOREFRONT_CONTENT.circleSection,
      ...(partial.circleSection || {}),
      items: Array.isArray(partial.circleSection?.items)
        ? partial.circleSection.items
        : DEFAULT_STOREFRONT_CONTENT.circleSection.items,
    },
    promoSection: {
      ...DEFAULT_STOREFRONT_CONTENT.promoSection,
      ...(partial.promoSection || {}),
      items: Array.isArray(partial.promoSection?.items)
        ? partial.promoSection.items
        : DEFAULT_STOREFRONT_CONTENT.promoSection.items,
    },
    editorialStories: Array.isArray(partial.editorialStories)
      ? partial.editorialStories
      : DEFAULT_STOREFRONT_CONTENT.editorialStories,
    wowDeals: {
      ...DEFAULT_STOREFRONT_CONTENT.wowDeals,
      ...(partial.wowDeals || {}),
    },
    featuredArrivals: {
      ...DEFAULT_STOREFRONT_CONTENT.featuredArrivals,
      ...(partial.featuredArrivals || {}),
    },
    lookbook: {
      ...DEFAULT_STOREFRONT_CONTENT.lookbook,
      ...(partial.lookbook || {}),
      items: Array.isArray(partial.lookbook?.items)
        ? partial.lookbook.items
        : DEFAULT_STOREFRONT_CONTENT.lookbook.items,
    },
    dealAlerts: {
      ...DEFAULT_STOREFRONT_CONTENT.dealAlerts,
      ...(partial.dealAlerts || {}),
    },
    disclaimer: {
      ...DEFAULT_STOREFRONT_CONTENT.disclaimer,
      ...(partial.disclaimer || {}),
    },
    updatedAt: partial.updatedAt || new Date().toISOString(),
  };
}

async function getDbClient() {
  if (hasValidAdminKey()) {
    return createAdminClient();
  }
  return await createServerClient();
}

export async function getStorefrontContent(): Promise<StorefrontContent> {
  if (await isSupabaseAvailable()) {
    try {
      const supabase = await getDbClient();
      const { data, error } = await supabase
        .from('storefront_content')
        .select('data, updated_at')
        .eq('id', CONTENT_ROW_ID)
        .maybeSingle();

      if (!error && data?.data) {
        return mergeWithDefaults({
          ...(data.data as Partial<StorefrontContent>),
          updatedAt: data.updated_at || (data.data as Partial<StorefrontContent>).updatedAt,
        });
      }
    } catch {
      // Fall back to local JSON if table hasn't been created yet
    }
  }

  try {
    const raw = await fs.readFile(CONTENT_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<StorefrontContent>;
    return mergeWithDefaults(parsed);
  } catch {
    return structuredClone(DEFAULT_STOREFRONT_CONTENT);
  }
}

export async function saveStorefrontContent(
  content: StorefrontContent
): Promise<StorefrontContent> {
  const merged = mergeWithDefaults({
    ...content,
    updatedAt: new Date().toISOString(),
  });

  if (await isSupabaseAvailable()) {
    try {
      const supabase = await getDbClient();
      const { error } = await supabase.from('storefront_content').upsert(
        {
          id: CONTENT_ROW_ID,
          data: merged,
          updated_at: merged.updatedAt,
        },
        { onConflict: 'id' }
      );
      if (!error) {
        return merged;
      }
      console.warn('Supabase storefront_content upsert failed, trying local fallback:', error.message);
    } catch (err) {
      console.warn('Supabase storefront_content write error:', err);
    }
  }

  try {
    await fs.mkdir(path.dirname(CONTENT_FILE), { recursive: true });
    await fs.writeFile(CONTENT_FILE, JSON.stringify(merged, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to write storefront-content.json:', err);
  }

  return merged;
}

export async function resetStorefrontContent(): Promise<StorefrontContent> {
  const fresh = structuredClone(DEFAULT_STOREFRONT_CONTENT);
  fresh.updatedAt = new Date().toISOString();
  return await saveStorefrontContent(fresh);
}
