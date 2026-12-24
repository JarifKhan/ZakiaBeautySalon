'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, Scissors } from 'lucide-react';

interface HeroSearchStripProps {
  heading?: string;
  placeholder?: string;
  ctaLabel?: string;
  ctaHref?: string;
}

export function HeroSearchStrip({
  heading = 'Find your next WOW! deal',
  placeholder = 'Search sarees, 3-piece suits, Kundan jewelry, pedicure...',
  ctaLabel = 'Book Salon',
  ctaHref = '/categories/salon-services',
}: HeroSearchStripProps) {
  const router = useRouter();
  const [term, setTerm] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = term.trim();
    router.push(clean ? `/search?q=${encodeURIComponent(clean)}` : '/search');
  };

  return (
    <div className="relative z-[5] w-full bg-brand-red-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 md:py-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 md:gap-6">
        <h2 className="text-lg md:text-2xl font-black tracking-tight text-white uppercase shrink-0">
          {heading}
        </h2>

        <div className="flex flex-1 items-center gap-3">
          <form onSubmit={handleSubmit} className="relative flex-1 bg-white">
            <label htmlFor="hero-quick-search" className="sr-only">
              {placeholder}
            </label>
            <input
              id="hero-quick-search"
              type="text"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder={placeholder}
              className="w-full bg-white text-sm md:text-base px-4 py-3 pr-11 text-gray-900 placeholder:text-gray-600 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Search catalog"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-800 hover:text-brand-red-600 p-1 cursor-pointer"
            >
              <Search className="w-5 h-5" />
            </button>
          </form>

          {ctaLabel && ctaHref && (
            <>
              <span className="hidden md:inline text-sm font-black uppercase text-white">or</span>
              <Link
                href={ctaHref}
                className="hidden md:inline-flex items-center justify-center gap-2 bg-gray-900 hover:bg-black text-white font-black uppercase text-xs tracking-wider px-7 py-3.5 transition-colors whitespace-nowrap shrink-0"
              >
                <Scissors className="w-4 h-4" />
                <span>{ctaLabel}</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
