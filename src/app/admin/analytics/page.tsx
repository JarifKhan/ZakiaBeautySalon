import { Suspense } from 'react';
import { connection } from 'next/server';
import { getOrders } from '@/lib/services/orders';
import { getProducts, getCategories } from '@/lib/services/catalog';
import { AnalyticsAdminView } from '@/components/admin/AnalyticsAdminView';

async function AnalyticsContent() {
  await connection();
  const [orders, products, categories] = await Promise.all([
    getOrders(),
    getProducts(),
    getCategories(),
  ]);
  return (
    <AnalyticsAdminView
      initialOrders={orders}
      initialProducts={products}
      categories={categories}
    />
  );
}

export default function AdminAnalyticsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-12 text-center text-xs text-zinc-500">Loading analytics...</div>
      }
    >
      <AnalyticsContent />
    </Suspense>
  );
}
