import { Suspense } from 'react';
import { connection } from 'next/server';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { SearchResultsClient } from '@/components/SearchResultsClient';
import { getCategories, getProducts } from '@/lib/services/catalog';

interface SearchPageProps {
  searchParams?: Promise<{
    q?: string;
    category?: string;
  }>;
}

async function SearchContent({ searchParams }: SearchPageProps) {
  await connection();
  const resolved = searchParams ? await searchParams : {};
  const q = resolved.q || '';
  const category = resolved.category || 'all';

  const [products, categories] = await Promise.all([getProducts(), getCategories()]);

  return (
    <SearchResultsClient
      key={`${q}::${category}`}
      initialQuery={q}
      initialCategory={category}
      allProducts={products}
      categories={categories}
    />
  );
}

export default function SearchPage(props: SearchPageProps) {
  return (
    <div className="min-h-screen flex flex-col bg-white text-gray-900">
      <Header />

      <main className="flex-1 bg-white">
        <Suspense
          fallback={
            <div className="max-w-7xl mx-auto px-4 py-20 text-center text-sm text-gray-500">
              Searching catalog...
            </div>
          }
        >
          <SearchContent {...props} />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
