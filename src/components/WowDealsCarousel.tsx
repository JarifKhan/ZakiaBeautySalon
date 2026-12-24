'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Product } from '@/types';
import { formatCurrency, calculateSavingsPercent } from '@/lib/utils';

interface WowDealsCarouselProps {
  products: Product[];
  eyebrow?: string;
  heading?: string;
  ctaLabel?: string;
  ctaHref?: string;
}

export function WowDealsCarousel({
  products,
  eyebrow = 'WOW!',
  heading = 'Deals at Zakia Beauty Salon',
  ctaLabel = 'All Deals',
  ctaHref = '/search',
}: WowDealsCarouselProps) {
  const scrollRef = useRef<HTMLUListElement>(null);

  const handleScroll = (direction: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const distance = Math.max(scrollRef.current.clientWidth * 0.75, 320);
    scrollRef.current.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
  };

  if (!products.length) return null;

  return (
    <section id="wow-deals" className="relative py-10 md:py-14 bg-brand-red-500">
      <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-white">
        <div className="relative w-full flex justify-between items-center mb-6 md:mb-10">
          <div>
            <p className="text-4xl md:text-5xl font-black leading-none tracking-tight text-white uppercase">
              {eyebrow}
            </p>
            <h2 className="font-black text-2xl md:text-4xl text-white leading-tight mt-1">
              {heading}
            </h2>
          </div>

          <div className="hidden md:flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleScroll('left')}
              aria-label="Previous deals"
              className="flex justify-center items-center rounded-full bg-gray-900 hover:bg-black text-white w-14 h-14 transition-colors cursor-pointer shadow-md"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              type="button"
              onClick={() => handleScroll('right')}
              aria-label="Next deals"
              className="flex justify-center items-center rounded-full bg-gray-900 hover:bg-black text-white w-14 h-14 transition-colors cursor-pointer shadow-md"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      <div className="relative w-full">
        <ul
          ref={scrollRef}
          tabIndex={0}
          className="flex overflow-x-auto snap-x snap-mandatory gap-3 md:gap-6 px-4 sm:px-6 lg:px-10 pb-2 hide-scrollbar"
        >
          {products.map((product) => {
            const img =
              product.images[0] ||
              'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80';
            const savings = calculateSavingsPercent(product.price, product.compare_at_price);

            const categoryHref = product.category?.slug
              ? `/categories/${product.category.slug}`
              : `/search?q=${encodeURIComponent(product.title)}`;

            return (
              <li
                key={product.id}
                className="snap-start shrink-0 w-44 sm:w-56 md:w-72 bg-white flex flex-col group shadow-sm"
              >
                <Link href={categoryHref} className="flex flex-col h-full">
                  <div className="relative w-full aspect-square bg-gray-100 overflow-hidden">
                    <Image
                      src={img}
                      alt={product.title}
                      fill
                      sizes="(max-width: 640px) 176px, (max-width: 768px) 224px, 288px"
                      className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                    {savings && (
                      <span className="absolute top-2.5 left-2.5 bg-brand-red-500 text-white text-[10px] font-black uppercase tracking-wider px-2 py-0.5">
                        -{savings}%
                      </span>
                    )}
                  </div>
                  <div className="flex flex-col justify-center gap-1 bg-white px-3 py-3.5 text-left md:text-center flex-1">
                    <span className="text-xs md:text-sm font-extrabold text-gray-900 line-clamp-2 leading-snug group-hover:text-brand-red-600 transition-colors">
                      {product.title}
                    </span>
                    <div className="flex items-center md:justify-center gap-2 mt-1">
                      <span className="text-sm md:text-base font-black text-brand-red-600">
                        {formatCurrency(product.price)}
                        <sup className="text-[10px]">*</sup>
                      </span>
                      {product.compare_at_price && product.compare_at_price > product.price && (
                        <span className="text-xs text-gray-400 line-through">
                          {formatCurrency(product.compare_at_price)}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {ctaLabel && ctaHref && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-7">
          <Link
            href={ctaHref}
            className="inline-flex items-center justify-center bg-white hover:bg-gray-100 text-gray-900 font-black uppercase text-xs md:text-sm tracking-wider px-8 py-3.5 transition-colors"
          >
            {ctaLabel}
          </Link>
        </div>
      )}
    </section>
  );
}
