import { Suspense } from 'react';
import { connection } from 'next/server';
import Link from 'next/link';
import Image from 'next/image';
import { Layers, ArrowUpRight } from 'lucide-react';
import { getCategories, getProducts } from '@/lib/services/catalog';

async function CollectionsContent() {
  await connection();
  const [categories, products] = await Promise.all([getCategories(), getProducts()]);
  const departments = categories.filter((c) => !c.parent_id);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 flex items-center gap-2">
            <Layers className="w-5 h-5 text-zinc-700" />
            <span>Collections &amp; Departments</span>
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            {departments.length} top-level departments and {categories.length - departments.length}{' '}
            subcategories across Zakia Beauty Salon.
          </p>
        </div>

        <Link
          href="/admin/products"
          className="px-3.5 py-2 text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-white rounded-lg transition-colors self-start sm:self-auto"
        >
          Manage Products
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {departments.map((dept) => {
          const subs = categories.filter((c) => c.parent_id === dept.id);
          const deptIds = new Set([dept.id, ...subs.map((s) => s.id)]);
          const productCount = products.filter(
            (p) => p.category_id && deptIds.has(p.category_id)
          ).length;

          return (
            <div
              key={dept.id}
              className="bg-white rounded-xl border border-zinc-200/80 shadow-xs overflow-hidden flex flex-col"
            >
              <div className="relative h-36 bg-zinc-100">
                {dept.image_url && (
                  <Image
                    src={dept.image_url}
                    alt={dept.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                )}
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-bold text-zinc-900">{dept.name}</h2>
                    <span className="text-[11px] font-mono font-semibold bg-zinc-100 text-zinc-700 px-2 py-0.5 rounded-full">
                      {productCount} items
                    </span>
                  </div>
                  {dept.description && (
                    <p className="text-xs text-zinc-500 mt-1 line-clamp-2">{dept.description}</p>
                  )}

                  {subs.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {subs.map((sub) => (
                        <Link
                          key={sub.id}
                          href={`/categories/${sub.slug}`}
                          target="_blank"
                          className="text-[11px] px-2 py-0.5 rounded bg-zinc-100 hover:bg-zinc-200 text-zinc-700 transition-colors"
                        >
                          {sub.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-zinc-100 flex items-center justify-between text-xs">
                  <span className="text-zinc-400 font-mono">/{dept.slug}</span>
                  <Link
                    href={`/categories/${dept.slug}`}
                    target="_blank"
                    className="text-emerald-600 hover:text-emerald-700 font-medium inline-flex items-center gap-1"
                  >
                    <span>View Live</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function AdminCollectionsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-12 text-center text-xs text-zinc-500">Loading collections...</div>
      }
    >
      <CollectionsContent />
    </Suspense>
  );
}
