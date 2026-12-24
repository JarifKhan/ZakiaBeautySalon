import { Suspense } from 'react';
import { connection } from 'next/server';
import { Tag } from 'lucide-react';
import { getProducts, getCategories } from '@/lib/services/catalog';
import { ProductTable } from '@/components/admin/ProductTable';

async function ProductsContent() {
  await connection();
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-zinc-900 flex items-center gap-2">
          <Tag className="w-5 h-5 text-zinc-700" />
          <span>Products</span>
        </h1>
        <p className="text-xs text-zinc-500 mt-0.5">
          Add, edit, price, and manage catalog items across all departments.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-zinc-200/80 shadow-xs p-5 sm:p-6">
        <ProductTable initialProducts={products} categories={categories} />
      </div>
    </div>
  );
}

export default function AdminProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-12 text-center text-xs text-zinc-500">Loading product catalog...</div>
      }
    >
      <ProductsContent />
    </Suspense>
  );
}
