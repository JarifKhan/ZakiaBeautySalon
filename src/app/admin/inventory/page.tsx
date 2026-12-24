import { Suspense } from 'react';
import { connection } from 'next/server';
import { getProducts, getCategories } from '@/lib/services/catalog';
import { InventoryAdminView } from '@/components/admin/InventoryAdminView';

async function InventoryContent() {
  await connection();
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);
  return <InventoryAdminView initialProducts={products} categories={categories} />;
}

export default function AdminInventoryPage() {
  return (
    <Suspense
      fallback={
        <div className="p-12 text-center text-xs text-zinc-500">Loading inventory...</div>
      }
    >
      <InventoryContent />
    </Suspense>
  );
}
