import fs from 'fs/promises';
import path from 'path';
import { StoreSettings, DEFAULT_SETTINGS } from '@/types/settings';
import { isSupabaseAvailable } from '@/lib/supabase/health';
import { createAdminClient, hasValidAdminKey } from '@/lib/supabase/admin';
import { createClient as createServerClient } from '@/lib/supabase/server';

export type { StoreSettings };
export { DEFAULT_SETTINGS };

const SETTINGS_FILE_PATH = path.join(process.cwd(), 'src', 'lib', 'data', 'store-settings.json');
const SETTINGS_ROW_ID = 'default';

async function getDbClient() {
  if (hasValidAdminKey()) {
    return createAdminClient();
  }
  return await createServerClient();
}

export async function getStoreSettings(): Promise<StoreSettings> {
  if (await isSupabaseAvailable()) {
    try {
      const supabase = await getDbClient();
      const { data, error } = await supabase
        .from('store_settings')
        .select('*')
        .eq('id', SETTINGS_ROW_ID)
        .maybeSingle();

      if (!error && data) {
        return {
          freeShippingThreshold:
            typeof data.free_shipping_threshold === 'number'
              ? Number(data.free_shipping_threshold)
              : DEFAULT_SETTINGS.freeShippingThreshold,
          standardShippingFee:
            typeof data.standard_shipping_fee === 'number'
              ? Number(data.standard_shipping_fee)
              : DEFAULT_SETTINGS.standardShippingFee,
          isFreeShippingEnabled:
            typeof data.is_free_shipping_enabled === 'boolean'
              ? data.is_free_shipping_enabled
              : DEFAULT_SETTINGS.isFreeShippingEnabled,
          updatedAt: data.updated_at || DEFAULT_SETTINGS.updatedAt,
        };
      }
    } catch {
      // Fall back to local JSON if table hasn't been created yet
    }
  }

  try {
    const data = await fs.readFile(SETTINGS_FILE_PATH, 'utf-8');
    const parsed = JSON.parse(data);
    return {
      freeShippingThreshold:
        typeof parsed.freeShippingThreshold === 'number' && !isNaN(parsed.freeShippingThreshold)
          ? parsed.freeShippingThreshold
          : DEFAULT_SETTINGS.freeShippingThreshold,
      standardShippingFee:
        typeof parsed.standardShippingFee === 'number' && !isNaN(parsed.standardShippingFee)
          ? parsed.standardShippingFee
          : DEFAULT_SETTINGS.standardShippingFee,
      isFreeShippingEnabled:
        typeof parsed.isFreeShippingEnabled === 'boolean'
          ? parsed.isFreeShippingEnabled
          : DEFAULT_SETTINGS.isFreeShippingEnabled,
      updatedAt: parsed.updatedAt || DEFAULT_SETTINGS.updatedAt,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function updateStoreSettings(updates: Partial<StoreSettings>): Promise<StoreSettings> {
  const current = await getStoreSettings();
  const updated: StoreSettings = {
    ...current,
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  if (await isSupabaseAvailable()) {
    try {
      const supabase = await getDbClient();
      const { error } = await supabase.from('store_settings').upsert(
        {
          id: SETTINGS_ROW_ID,
          free_shipping_threshold: updated.freeShippingThreshold,
          standard_shipping_fee: updated.standardShippingFee,
          is_free_shipping_enabled: updated.isFreeShippingEnabled,
          updated_at: updated.updatedAt,
        },
        { onConflict: 'id' }
      );
      if (!error) {
        return updated;
      }
      console.warn('Supabase store_settings upsert failed, trying local fallback:', error.message);
    } catch (err) {
      console.warn('Supabase store_settings write error:', err);
    }
  }

  try {
    await fs.writeFile(SETTINGS_FILE_PATH, JSON.stringify(updated, null, 2), 'utf-8');
  } catch (error) {
    console.error('Failed to write store-settings.json:', error);
  }

  return updated;
}
