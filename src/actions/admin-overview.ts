'use server';

import { getProducts, getCategories } from '@/lib/services/catalog';
import { getOrders } from '@/lib/services/orders';
import { getStoreSettings } from '@/lib/services/settings';
import { isSupabaseAvailable } from '@/lib/supabase/health';

export async function getAdminSidebarCountsAction() {
  const [products, orders] = await Promise.all([getProducts(), getOrders()]);
  const pendingOrdersCount = orders.filter(
    (o) => o.status === 'pending_verification' || o.status === 'confirmed'
  ).length;

  return {
    productsCount: products.length,
    pendingOrdersCount,
  };
}

export async function getAdminLiveDataAction() {
  const [products, categories, orders, settings, supabaseOnline] = await Promise.all([
    getProducts(),
    getCategories(),
    getOrders(),
    getStoreSettings(),
    isSupabaseAvailable(),
  ]);

  return {
    products,
    categories,
    orders,
    settings,
    supabaseOnline,
  };
}
