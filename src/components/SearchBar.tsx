'use client';

import React, { useState, useEffect, useRef, useCallback, useId } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Search,
  X,
  Clock,
  TrendingUp,
  ArrowRight,
  Loader2,
  Tag,
} from 'lucide-react';
import { formatCurrency, calculateSavingsPercent } from '@/lib/utils';

interface SearchProductItem {
  id: string;
  title: string;
  slug: string;
  brand: string;
  price: number;
  compare_at_price?: number | null;
  image: string;
  categoryName: string;
  categorySlug: string;
}

interface SearchCategoryItem {
  id: string;
  name: string;
  slug: string;
}

interface SearchApiResponse {
  query: string;
  total: number;
  usedTypoFallback?: boolean;
  correctedQuery?: string | null;
  categories: SearchCategoryItem[];
  products: SearchProductItem[];
}

const RECENT_STORAGE_KEY = 'zakia_recent_searches';
const TRENDING_SEARCHES = [
  'Banarasi Saree',
  'Three-Piece Suit',
  'Kundan Jewelry',
  'Spa Pedicure',
  'Eyebrow Threading',
  'Punjabi Kurta',
];

interface SearchBarProps {
  placeholder?: string;
  autoFocus?: boolean;
  onNavigate?: () => void;
  className?: string;
}

const HIGHLIGHT_STOP_WORDS = new Set([
  'a', 'an', 'and', 'at', 'by', 'for', 'from', 'in', 'of', 'on', 'or', 'the', 'to', 'with',
]);

function HighlightMatch({ text, query }: { text: string; query: string }) {
  const rawTokens = query
    .trim()
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 2 && !HIGHLIGHT_STOP_WORDS.has(t));

  const uniqueTokens = Array.from(new Set(rawTokens)).sort((a, b) => b.length - a.length);
  if (uniqueTokens.length === 0) return <>{text}</>;

  const pattern = uniqueTokens
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|');
  const regex = new RegExp(`(\\b(?:${pattern})[a-z0-9]*)`, 'gi');
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, i) => {
        const lower = part.toLowerCase();
        const isMatch = uniqueTokens.some((t) => lower.startsWith(t));
        return isMatch ? (
          <mark key={i} className="bg-red-100 text-gray-900 font-bold rounded-xs px-0.5">
            {part}
          </mark>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        );
      })}
    </>
  );
}

export function SearchBar({
  placeholder = 'What can we help you find?',
  autoFocus = false,
  onNavigate,
  className = '',
}: SearchBarProps) {
  const router = useRouter();
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<SearchApiResponse | null>(null);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);

  // Load recent searches on client mount
  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const raw = localStorage.getItem(RECENT_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            setRecentSearches(parsed.slice(0, 5));
          }
        }
      } catch {
        // Ignore storage errors
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Global keyboard shortcut: Ctrl+K or '/' focuses the search input
  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      } else if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced live search fetch with AbortController
  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(trimmed)}&limit=6`,
          { signal: controller.signal }
        );
        if (!res.ok) throw new Error('Search request failed');
        const data: SearchApiResponse = await res.json();
        setResults(data);
        setActiveIndex(-1);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setResults({ query: trimmed, total: 0, categories: [], products: [] });
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const activeResults = query.trim() ? results : null;
  const activeLoading = Boolean(query.trim()) && isLoading;

  const saveRecentSearch = useCallback((term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentSearches((prev) => {
      const next = [clean, ...prev.filter((item) => item.toLowerCase() !== clean.toLowerCase())].slice(0, 5);
      try {
        localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const removeRecentSearch = (term: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setRecentSearches((prev) => {
      const next = prev.filter((item) => item !== term);
      try {
        localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    try {
      localStorage.removeItem(RECENT_STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const navigateToSearch = (term: string) => {
    const clean = term.trim();
    if (clean) saveRecentSearch(clean);
    setIsOpen(false);
    inputRef.current?.blur();
    if (onNavigate) onNavigate();
    router.push(clean ? `/search?q=${encodeURIComponent(clean)}` : '/search');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeIndex >= 0 && activeResults?.products[activeIndex]) {
      const target = activeResults.products[activeIndex];
      saveRecentSearch(target.title);
      setIsOpen(false);
      if (onNavigate) onNavigate();
      router.push(`/search?q=${encodeURIComponent(target.title)}`);
      return;
    }
    navigateToSearch(query);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
      return;
    }

    const listCount = activeResults?.products.length ?? 0;
    if (!isOpen || listCount === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % listCount);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? listCount - 1 : prev - 1));
    }
  };

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <form
        onSubmit={handleSubmit}
        role="search"
        className="relative flex w-full items-center"
      >
        <div
          className={`relative flex w-full items-center border transition-all ${
            isOpen
              ? 'bg-white border-brand-red-600 ring-2 ring-brand-red-500/15'
              : 'bg-gray-100 border-gray-200 hover:border-gray-300'
          }`}
        >
          <input
            ref={inputRef}
            type="text"
            autoFocus={autoFocus}
            value={query}
            onFocus={() => setIsOpen(true)}
            onChange={(e) => {
              const nextVal = e.target.value;
              setQuery(nextVal);
              if (!nextVal.trim()) {
                setResults(null);
                setIsLoading(false);
                setActiveIndex(-1);
              }
              setIsOpen(true);
            }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            aria-label={placeholder}
            role="combobox"
            aria-expanded={isOpen}
            aria-controls={listboxId}
            aria-autocomplete="list"
            className="w-full bg-transparent text-sm sm:text-base font-normal px-4 py-2.5 sm:py-3 pr-24 text-gray-900 placeholder:text-gray-600 focus:outline-none"
          />

          <div className="absolute right-2 flex items-center gap-1">
            {activeLoading && (
              <Loader2 className="w-4 h-4 text-brand-red-600 animate-spin mr-1" />
            )}

            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setResults(null);
                  inputRef.current?.focus();
                }}
                aria-label="Clear search query"
                className="p-1.5 text-gray-400 hover:text-gray-800 rounded-full hover:bg-gray-200/70 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            {!query && !isOpen && (
              <kbd className="hidden lg:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono font-semibold text-gray-500 bg-white border border-gray-300 rounded mr-1">
                /
              </kbd>
            )}

            <button
              type="submit"
              aria-label="Submit search"
              className="p-2 text-gray-800 hover:text-brand-red-600 transition-colors cursor-pointer"
            >
              <Search className="w-5 h-5 stroke-[2.2]" />
            </button>
          </div>
        </div>
      </form>

      {/* Instant Predictive Dropdown Panel */}
      {isOpen && (
        <div
          id={listboxId}
          role="listbox"
          className="absolute left-0 right-0 top-full mt-1 bg-white border border-gray-200 shadow-2xl z-50 overflow-hidden max-h-[75vh] overflow-y-auto"
        >
          {!query.trim() ? (
            <div className="p-4 sm:p-5 space-y-5">
              {/* Recent Searches */}
              {recentSearches.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      Recent Searches
                    </span>
                    <button
                      type="button"
                      onClick={clearRecentSearches}
                      className="text-[11px] font-semibold text-brand-red-600 hover:underline cursor-pointer"
                    >
                      Clear all
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((term) => (
                      <div
                        key={term}
                        onClick={() => {
                          setQuery(term);
                          navigateToSearch(term);
                        }}
                        className="inline-flex items-center gap-1.5 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-medium px-3 py-1.5 rounded-full cursor-pointer transition-colors"
                      >
                        <span>{term}</span>
                        <button
                          type="button"
                          onClick={(e) => removeRecentSearch(term, e)}
                          aria-label={`Remove ${term}`}
                          className="text-gray-400 hover:text-gray-700 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Popular / Trending Searches */}
              <div className="space-y-2.5">
                <span className="text-[11px] font-black uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-brand-red-600" />
                  Trending Searches
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {TRENDING_SEARCHES.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => {
                        setQuery(term);
                        navigateToSearch(term);
                      }}
                      className="flex items-center justify-between px-3 py-2 text-xs font-semibold text-gray-800 bg-gray-50 hover:bg-brand-red-500 hover:text-white border border-gray-200 hover:border-brand-red-500 transition-colors text-left cursor-pointer"
                    >
                      <span className="truncate">{term}</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0 opacity-60" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div>
              {/* Matching Categories */}
              {activeResults && activeResults.categories.length > 0 && (
                <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center flex-wrap gap-2">
                  <span className="text-[10px] font-black uppercase tracking-wider text-gray-500 flex items-center gap-1">
                    <Tag className="w-3 h-3 text-brand-red-600" />
                    Departments:
                  </span>
                  {activeResults.categories.map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/categories/${cat.slug}`}
                      onClick={() => {
                        saveRecentSearch(query);
                        setIsOpen(false);
                        if (onNavigate) onNavigate();
                      }}
                      className="text-xs font-bold uppercase px-2.5 py-1 bg-white border border-gray-200 hover:border-brand-red-600 hover:text-brand-red-600 text-gray-800 transition-colors"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              )}

              {/* Matching Products */}
              {activeLoading && !activeResults ? (
                <div className="p-8 text-center text-xs text-gray-500 flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-brand-red-600" />
                  <span>Searching deals...</span>
                </div>
              ) : activeResults && activeResults.products.length > 0 ? (
                <div className="divide-y divide-gray-100">
                  {activeResults.usedTypoFallback && (
                    <div className="px-4 py-2 bg-amber-50 text-amber-900 text-xs font-medium border-b border-amber-100">
                      {activeResults.correctedQuery ? (
                        <>
                          Showing results for{' '}
                          <strong className="font-bold">&ldquo;{activeResults.correctedQuery}&rdquo;</strong>
                          <span className="text-amber-700"> (searched: &ldquo;{query.trim()}&rdquo;)</span>
                        </>
                      ) : (
                        <>Showing closest matches for &ldquo;{query.trim()}&rdquo;</>
                      )}
                    </div>
                  )}
                  {activeResults.products.map((product, idx) => {
                    const savings = calculateSavingsPercent(
                      product.price,
                      product.compare_at_price
                    );
                    const isHighlighted = idx === activeIndex;

                    return (
                      <Link
                        key={product.id}
                        href={`/search?q=${encodeURIComponent(product.title)}`}
                        role="option"
                        aria-selected={isHighlighted}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => {
                          saveRecentSearch(product.title);
                          setIsOpen(false);
                          if (onNavigate) onNavigate();
                        }}
                        className={`flex items-center gap-3.5 px-4 py-3 transition-colors ${
                          isHighlighted ? 'bg-red-50/70' : 'hover:bg-gray-50'
                        }`}
                      >
                        <div className="relative w-12 h-14 bg-gray-100 border border-gray-200 shrink-0 overflow-hidden">
                          {product.image && (
                            <Image
                              src={product.image}
                              alt={product.title}
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 truncate">
                              {product.brand}
                            </span>
                            {product.categoryName && (
                              <span className="text-[10px] text-gray-400">
                                · {product.categoryName}
                              </span>
                            )}
                          </div>
                          <p className="text-xs sm:text-sm font-semibold text-gray-900 truncate mt-0.5">
                            <HighlightMatch
                              text={product.title}
                              query={activeResults.correctedQuery || query}
                            />
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-sm font-black text-brand-red-600">
                              {formatCurrency(product.price)}
                            </span>
                            {product.compare_at_price &&
                              product.compare_at_price > product.price && (
                                <span className="text-xs text-gray-400 line-through">
                                  {formatCurrency(product.compare_at_price)}
                                </span>
                              )}
                            {savings && (
                              <span className="text-[10px] font-black uppercase bg-red-100 text-brand-red-600 px-1.5 py-0.5">
                                Save {savings}%
                              </span>
                            )}
                          </div>
                        </div>

                        <ArrowRight className="w-4 h-4 text-gray-400 shrink-0" />
                      </Link>
                    );
                  })}

                  {/* View All Results Footer */}
                  <button
                    type="button"
                    onClick={() => navigateToSearch(query)}
                    className="w-full py-3.5 px-4 bg-brand-red-500 hover:bg-brand-red-600 text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <span>
                      View all {activeResults.total} {activeResults.total === 1 ? 'result' : 'results'} for &ldquo;
                      {query.trim()}&rdquo;
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="p-6 text-center space-y-3">
                  <p className="text-xs font-semibold text-gray-800">
                    No instant matches for &ldquo;{query.trim()}&rdquo;
                  </p>
                  <p className="text-[11px] text-gray-500">
                    Try searching for Sarees, Suits, Kundan Jewelry, Pedicure, or Eyebrow Threading.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigateToSearch(query)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-gray-900 hover:bg-black text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                  >
                    <span>Search Full Catalog</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
