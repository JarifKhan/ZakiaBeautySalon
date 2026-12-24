import { Suspense } from 'react';
import { connection } from 'next/server';
import { Truck, CheckCircle2, AlertTriangle, Database, Shield, Package } from 'lucide-react';
import { getStoreSettings } from '@/lib/services/settings';
import { getProducts, getCategories } from '@/lib/services/catalog';
import { getOrders } from '@/lib/services/orders';
import { isSupabaseAvailable } from '@/lib/supabase/health';
import { ShippingSettingsControl } from '@/components/admin/ShippingSettingsControl';

async function SettingsContent() {
  await connection();
  const [settings, products, categories, orders, supabaseOnline] = await Promise.all([
    getStoreSettings(),
    getProducts(),
    getCategories(),
    getOrders(),
    isSupabaseAvailable(),
  ]);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-zinc-900 flex items-center gap-2">
          <Truck className="w-5 h-5 text-zinc-700" />
          <span>Shipping &amp; Store Settings</span>
        </h1>
        <p className="text-xs text-zinc-500 mt-0.5">
          Configure free shipping promotions, delivery rates, and monitor store backend health.
        </p>
      </div>

      {/* Live Status Cards (matching Diyaara Settings) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-5 border border-zinc-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
              Supabase Database
            </span>
            {supabaseOnline ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-amber-500" />
            )}
          </div>
          <div className="text-sm font-bold text-zinc-900 flex items-center gap-1.5">
            <Database className="w-4 h-4 text-zinc-500" />
            <span>{supabaseOnline ? 'Connected' : 'Local Fallback Mode'}</span>
          </div>
          <p className="text-[11px] text-zinc-500">
            {products.length} products · {categories.length} categories
          </p>
        </div>

        <div className="bg-white rounded-xl p-5 border border-zinc-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
              Authentication
            </span>
            <Shield className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-sm font-bold text-zinc-900">Supabase Auth + Demo Fallback</div>
          <p className="text-[11px] text-zinc-500">Protected admin &amp; customer sessions active</p>
        </div>

        <div className="bg-white rounded-xl p-5 border border-zinc-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
              Order Pipeline
            </span>
            <Package className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-sm font-bold text-zinc-900">{orders.length} Total Orders</div>
          <p className="text-[11px] text-zinc-500">COD, Bank Transfer &amp; Checkout active</p>
        </div>
      </div>

      {/* Shipping & Delivery Logistics */}
      <div className="bg-white rounded-xl border border-zinc-200/80 shadow-xs p-6">
        <ShippingSettingsControl initialSettings={settings} />
      </div>
    </div>
  );
}

export default function AdminSettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-12 text-center text-xs text-zinc-500">Loading store settings...</div>
      }
    >
      <SettingsContent />
    </Suspense>
  );
}
