import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Sparkles, ChevronRight } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ProductCard } from '@/components/ProductCard';
import { FilterBar } from '@/components/FilterBar';
import { getCategories, getProducts } from '@/lib/services/catalog';

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map((c) => ({ slug: c.slug }));
}

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<{
    sort?: string;
    sortBy?: string;
    size?: string;
    color?: string;
    price?: string;
    category?: string;
    viewAll?: string;
  }>;
}

async function CategoryContent({ params, searchParams }: CategoryPageProps) {
  const { slug } = await params;
  const resolvedParams = searchParams ? await searchParams : {};
  const sort = resolvedParams.sort || resolvedParams.sortBy || 'featured';
  const size = resolvedParams.size;
  const color = resolvedParams.color;
  const priceParam = resolvedParams.price;
  const isViewAll = resolvedParams.viewAll === 'true';

  let minPrice: number | undefined;
  let maxPrice: number | undefined;
  if (priceParam === 'under_35') {
    maxPrice = 35;
  } else if (priceParam === '35_60') {
    minPrice = 35;
    maxPrice = 60;
  } else if (priceParam === '60_100') {
    minPrice = 60;
    maxPrice = 100;
  } else if (priceParam === 'over_100') {
    minPrice = 100;
  }

  const categories = await getCategories();
  const currentCategory = categories.find((c) => c.slug === slug);

  if (!currentCategory) {
    notFound();
  }

  const parentCategory = currentCategory.parent_id
    ? categories.find((c) => c.id === currentCategory.parent_id)
    : null;

  const departmentCategory = parentCategory || currentCategory;
  const subcategories = categories.filter((c) => c.parent_id === departmentCategory.id);

  const products = await getProducts({
    categorySlug: slug,
    size,
    color,
    minPrice,
    maxPrice,
    sortBy: (sort as 'featured' | 'price_asc' | 'price_desc' | 'newest') || 'featured',
    limit: isViewAll ? undefined : 12,
  });

  return (
    <>
      {/* Breadcrumb */}
      <div className="mb-4 flex items-center gap-1.5 text-xs text-gray-500 flex-wrap">
        <Link href="/" className="hover:text-brand-red-600 transition-colors">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
        {parentCategory ? (
          <>
            <Link
              href={`/categories/${parentCategory.slug}`}
              className="hover:text-brand-red-600 transition-colors"
            >
              {parentCategory.name}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
            <span className="font-bold text-gray-900">{currentCategory.name}</span>
          </>
        ) : (
          <span className="font-bold text-gray-900">{currentCategory.name}</span>
        )}
      </div>

      {/* Burlington-Style Department Deals Header */}
      <div className="mb-8 border-b border-gray-200 pb-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-black uppercase tracking-widest text-brand-red-600">
              {parentCategory ? `${parentCategory.name} Deals` : 'WOW! Department Deals'}
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tight text-gray-900 mt-1">
              {currentCategory.name}
            </h1>
            {currentCategory.description && (
              <p className="text-sm text-gray-600 mt-2 max-w-2xl leading-relaxed">
                {currentCategory.description}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto">
            <span className="text-xs font-black uppercase tracking-wider bg-gray-100 border border-gray-200 text-gray-900 px-3.5 py-1.5">
              {products.length} {products.length === 1 ? 'Deal' : 'Deals'} Available
            </span>
          </div>
        </div>

        {/* Subcategory Navigation Pills */}
        {subcategories.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center gap-2 pt-1">
            <Link
              href={`/categories/${departmentCategory.slug}`}
              className={`text-xs uppercase tracking-wider px-4 py-2 font-black transition-colors ${
                currentCategory.id === departmentCategory.id
                  ? 'bg-gray-900 text-white'
                  : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
              }`}
            >
              All {departmentCategory.name}
            </Link>
            {subcategories.map((sub) => {
              const isActive = currentCategory.id === sub.id;
              return (
                <Link
                  key={sub.id}
                  href={`/categories/${sub.slug}`}
                  className={`text-xs uppercase tracking-wider px-4 py-2 font-bold transition-colors ${
                    isActive
                      ? 'bg-brand-red-500 text-white font-black'
                      : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                  }`}
                >
                  {sub.name}
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Horizontal Filter & Sort Toolbar */}
      <div className="mb-6">
        <FilterBar
          categories={categories}
          totalProducts={products.length}
          pageSize={12}
          activeCategorySlug={slug}
        />
      </div>

      {/* Burlington-Style Deal Cards Grid (No separate Product Detail Page) */}
      {products.length === 0 ? (
        <div className="text-center py-20 bg-gray-50 text-gray-900 border border-gray-200 my-6 space-y-3">
          <Sparkles className="w-10 h-10 text-gray-300 mx-auto" />
          <h3 className="text-base font-black uppercase text-gray-900">
            No deals match your selected filters
          </h3>
          <p className="text-xs text-gray-500 max-w-md mx-auto">
            Try loosening your filters or resetting the dropdowns to explore all deals in this department.
          </p>
          <Link
            href={`/categories/${departmentCategory.slug}`}
            className="inline-block mt-2 text-xs font-black uppercase text-brand-red-600 hover:underline"
          >
            ← View all in {departmentCategory.name}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 my-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {/* Burlington-style Pricing & Selection Disclaimer */}
      <div className="mt-12 pt-6 border-t border-gray-200 text-xs text-gray-500 leading-relaxed">
        *Styles, selections, sizes, and promotional prices may vary as new designer shipments arrive. Compare-at prices reflect estimated full-price department store retail values for similar merchandise.
      </div>
    </>
  );
}

export default function CategoryPage(props: CategoryPageProps) {
  return (
    <div className="min-h-screen flex flex-col bg-white text-gray-900">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <Suspense
          fallback={
            <div className="py-20 text-center text-sm text-gray-500">
              Loading department deals...
            </div>
          }
        >
          <CategoryContent {...props} />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
