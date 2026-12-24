'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, SlidersHorizontal, X, ArrowRight, Sparkles } from 'lucide-react';
import { Category, Product } from '@/types';
import { ProductCard } from '@/components/ProductCard';
import { searchCatalog } from '@/lib/search';

interface SearchResultsClientProps {
  initialQuery: string;
  allProducts: Product[];
  categories: Category[];
  initialCategory?: string;
}

const POPULAR_TERMS = [
  'Banarasi Saree',
  'Three-Piece Suit',
  'Kundan Jewelry',
  'Spa Pedicure',
  'Eyebrow Threading',
  'Punjabi Kurta',
  'Maxi Dress',
  'Serum',
];

export function SearchResultsClient({
  initialQuery,
  allProducts,
  categories,
  initialCategory = 'all',
}: SearchResultsClientProps) {
  const router = useRouter();
  const [queryInput, setQueryInput] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [priceRange, setPriceRange] = useState<'all' | 'under_35' | '35_60' | '60_100' | 'over_100'>('all');
  const [sortBy, setSortBy] = useState<'relevance' | 'price_asc' | 'price_desc' | 'savings'>('relevance');

  const departments = useMemo(() => categories.filter((c) => !c.parent_id), [categories]);

  const { minPrice, maxPrice } = useMemo(() => {
    switch (priceRange) {
      case 'under_35':
        return { minPrice: undefined, maxPrice: 35 };
      case '35_60':
        return { minPrice: 35, maxPrice: 60 };
      case '60_100':
        return { minPrice: 60, maxPrice: 100 };
      case 'over_100':
        return { minPrice: 100, maxPrice: undefined };
      default:
        return { minPrice: undefined, maxPrice: undefined };
    }
  }, [priceRange]);

  const results = useMemo(() => {
    return searchCatalog(allProducts, categories, initialQuery, {
      categorySlug: selectedCategory,
      minPrice,
      maxPrice,
      sortBy,
    });
  }, [allProducts, categories, initialQuery, selectedCategory, minPrice, maxPrice, sortBy]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = queryInput.trim();
    router.push(clean ? `/search?q=${encodeURIComponent(clean)}` : '/search');
  };

  const hasActiveFilters = selectedCategory !== 'all' || priceRange !== 'all' || sortBy !== 'relevance';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Top Search Header */}
      <div className="bg-white border border-gray-200 p-6 sm:p-8 space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-black uppercase tracking-widest text-brand-red-600">
              Catalog Search
            </p>
            <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-gray-900 mt-1">
              {initialQuery ? (
                <>
                  Results for &ldquo;{initialQuery}&rdquo;
                </>
              ) : (
                'Explore All Deals & Services'
              )}
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 mt-1">
              {results.usedTypoFallback ? (
                results.correctedQuery ? (
                  <>
                    Showing results for{' '}
                    <strong className="text-brand-red-600">&ldquo;{results.correctedQuery}&rdquo;</strong>{' '}
                    —{' '}
                  </>
                ) : (
                  'Showing closest matches — '
                )
              ) : (
                'Showing '
              )}
              <strong className="text-gray-900">{results.total}</strong>{' '}
              {results.total === 1 ? 'item' : 'items'}
              {selectedCategory !== 'all' && (
                <>
                  {' '}in{' '}
                  <strong className="text-gray-900">
                    {categories.find((c) => c.slug === selectedCategory)?.name || selectedCategory}
                  </strong>
                </>
              )}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex w-full md:w-96">
            <div className="relative flex-1">
              <input
                type="text"
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                placeholder="Refine your search..."
                className="w-full bg-gray-100 border border-gray-300 px-4 py-2.5 pr-9 text-sm text-gray-900 focus:outline-none focus:border-brand-red-600 focus:bg-white transition-colors"
              />
              {queryInput && (
                <button
                  type="button"
                  onClick={() => {
                    setQueryInput('');
                    router.push('/search');
                  }}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="bg-brand-red-500 hover:bg-brand-red-600 text-white font-bold uppercase tracking-wider text-xs px-5 transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Search className="w-4 h-4" />
              <span>Search</span>
            </button>
          </form>
        </div>

        {/* Matching Categories Quick Pills */}
        {results.categories.length > 0 && (
          <div className="pt-4 border-t border-gray-100 flex items-center flex-wrap gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 mr-1">
              Matching Departments:
            </span>
            {results.categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/categories/${cat.slug}`}
                className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wide px-3 py-1 bg-gray-100 hover:bg-brand-red-500 hover:text-white text-gray-800 transition-colors"
              >
                <span>{cat.name}</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Filter & Sort Bar */}
      <div className="bg-gray-50 border border-gray-200 px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gray-700 mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5 text-brand-red-600" />
            Filter:
          </span>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Filter by Department"
            className="text-xs font-semibold bg-white border border-gray-300 px-3 py-2 focus:outline-none focus:border-brand-red-600"
          >
            <option value="all">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.slug}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            value={priceRange}
            onChange={(e) =>
              setPriceRange(
                e.target.value as 'all' | 'under_35' | '35_60' | '60_100' | 'over_100'
              )
            }
            aria-label="Filter by Price"
            className="text-xs font-semibold bg-white border border-gray-300 px-3 py-2 focus:outline-none focus:border-brand-red-600"
          >
            <option value="all">Any Price</option>
            <option value="under_35">Under $35</option>
            <option value="35_60">$35 – $60</option>
            <option value="60_100">$60 – $100</option>
            <option value="over_100">Over $100</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setPriceRange('all');
                setSortBy('relevance');
              }}
              className="text-xs font-bold text-brand-red-600 hover:underline px-2 py-1 cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="search-sort" className="text-xs font-bold uppercase text-gray-600">
            Sort:
          </label>
          <select
            id="search-sort"
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as 'relevance' | 'price_asc' | 'price_desc' | 'savings')
            }
            className="text-xs font-semibold bg-white border border-gray-300 px-3 py-2 focus:outline-none focus:border-brand-red-600"
          >
            <option value="relevance">Best Match</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="savings">Biggest Savings %</option>
          </select>
        </div>
      </div>

      {/* Product Grid or Empty State */}
      {results.products.length === 0 ? (
        <div className="bg-white border border-gray-200 p-12 text-center space-y-5">
          <div className="w-12 h-12 rounded-full bg-red-50 text-brand-red-600 flex items-center justify-center mx-auto">
            <Sparkles className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-lg font-black uppercase text-gray-900">
              No exact matches found{initialQuery ? ` for "${initialQuery}"` : ''}
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 max-w-md mx-auto">
              Try searching with a broader term, checking spelling, or exploring one of our popular categories below.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-2 pt-2">
            {POPULAR_TERMS.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => {
                  setQueryInput(term);
                  router.push(`/search?q=${encodeURIComponent(term)}`);
                }}
                className="text-xs font-bold uppercase px-3.5 py-2 bg-gray-100 hover:bg-brand-red-500 hover:text-white text-gray-800 transition-colors cursor-pointer"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {results.products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
