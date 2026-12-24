'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Sparkles, ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import { Product, ProductVariant } from '@/types';
import { formatCurrency, calculateSavingsPercent } from '@/lib/utils';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const images =
    product.images && product.images.length > 0
      ? product.images
      : [
          'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80',
        ];
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | undefined>(
    product.variants?.[0]
  );

  const activePrice = selectedVariant?.price ?? product.price;
  const activeCompareAt = selectedVariant?.compare_at_price ?? product.compare_at_price;
  const savingsPercent = calculateSavingsPercent(activePrice, activeCompareAt);
  const activeImage = images[activeImageIdx] || images[0];
  const hasMultipleImages = images.length > 1;
  const hasMultipleVariants = (product.variants?.length ?? 0) > 1;
  const isSalonService =
    product.category?.slug === 'salon-services' ||
    product.category?.slug === 'pedicure' ||
    product.category?.slug === 'eyebrow-grooming' ||
    Boolean(product.attributes?.duration);

  const handlePrevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveImageIdx((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveImageIdx((prev) => (prev + 1) % images.length);
  };

  return (
    <article className="group relative flex flex-col bg-white border border-gray-200 overflow-hidden hover:border-gray-300 hover:shadow-md transition-all duration-200">
      {/* Top Badges (Burlington Off-Price Style) */}
      <div className="absolute top-2.5 left-2.5 z-10 flex flex-col gap-1.5 items-start pointer-events-none">
        {savingsPercent && (
          <span className="bg-brand-red-500 text-white text-[10px] font-black uppercase tracking-wider px-2 py-0.5 shadow-2xs">
            Save {savingsPercent}%
          </span>
        )}
        {product.is_featured && (
          <span className="bg-white/95 text-gray-900 text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 border border-gray-200 shadow-2xs flex items-center gap-1">
            <Sparkles className="w-2.5 h-2.5 text-brand-red-600" /> WOW! Find
          </span>
        )}
      </div>

      {/* Product Showcase Image (Inline Multi-Angle Viewer, No PDP / No Cart) */}
      <div className="relative aspect-4/5 w-full bg-[#EAEAEA] overflow-hidden">
        <Image
          src={activeImage}
          alt={product.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover object-center group-hover:scale-[1.03] transition-transform duration-500"
        />

        {hasMultipleImages && (
          <>
            <button
              type="button"
              onClick={handlePrevImage}
              aria-label="Previous image"
              className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/55 hover:bg-black/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNextImage}
              aria-label="Next image"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/55 hover:bg-black/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <div className="absolute bottom-2 inset-x-0 flex justify-center gap-1">
              {images.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  aria-label={`View photo ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === activeImageIdx ? 'w-4 bg-brand-red-500' : 'w-1.5 bg-white/80'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Card Body */}
      <div className="p-4 flex flex-col flex-1">
        {/* Brand & Category */}
        <p className="text-[11px] font-black uppercase tracking-wider text-gray-500 mb-1 truncate">
          {product.brand}
          {product.category?.name ? ` · ${product.category.name}` : ''}
        </p>

        {/* Title */}
        <h3 className="font-bold text-gray-900 text-sm line-clamp-2 leading-snug mb-1.5">
          {product.title}
        </h3>

        {/* Short Description */}
        {product.description && (
          <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed mb-2.5">
            {product.description}
          </p>
        )}

        {/* Attribute Pills */}
        <div className="text-xs text-gray-800 mb-3 flex flex-wrap gap-1">
          {product.attributes.fabric && (
            <span className="bg-gray-100 text-gray-800 px-2 py-0.5 text-[10px] font-bold uppercase truncate max-w-[190px]">
              {String(product.attributes.fabric)}
            </span>
          )}
          {product.attributes.duration && (
            <span className="bg-red-50 text-brand-red-600 px-2 py-0.5 text-[10px] font-bold uppercase">
              ⏱ {String(product.attributes.duration)}
            </span>
          )}
          {product.attributes.material && !product.attributes.fabric && (
            <span className="bg-gray-100 text-gray-800 px-2 py-0.5 text-[10px] font-bold uppercase truncate max-w-[190px]">
              {String(product.attributes.material)}
            </span>
          )}
          {product.attributes.volume && (
            <span className="bg-gray-100 text-gray-800 px-2 py-0.5 text-[10px] font-bold uppercase">
              {String(product.attributes.volume)}
            </span>
          )}
        </div>

        {/* Available Sizes / Options Preview (check variant pricing) */}
        {hasMultipleVariants && product.variants && (
          <div className="mb-3">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">
              Available Options:
            </span>
            <div className="flex flex-wrap gap-1">
              {product.variants.map((variant) => {
                const isSelected = selectedVariant?.id === variant.id;
                const isOutOfStock = variant.stock_quantity <= 0;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    disabled={isOutOfStock}
                    onClick={() => setSelectedVariant(variant)}
                    className={`px-2 py-1 text-[10px] font-bold border transition-colors ${
                      isSelected
                        ? 'bg-gray-900 text-white border-gray-900'
                        : isOutOfStock
                        ? 'bg-gray-50 text-gray-300 border-gray-200 line-through cursor-not-allowed'
                        : 'bg-white text-gray-700 border-gray-300 hover:border-gray-900 cursor-pointer'
                    }`}
                  >
                    {variant.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Burlington-Style Pricing & In-Store Availability Footer */}
        <div className="mt-auto pt-3 border-t border-gray-100 flex items-end justify-between gap-2">
          <div className="flex flex-col">
            <span className="text-lg font-black text-brand-red-600 leading-none">
              {formatCurrency(activePrice)}
              <sup className="text-[10px]">*</sup>
            </span>
            {activeCompareAt && activeCompareAt > activePrice && (
              <span className="text-[11px] text-gray-400 line-through mt-0.5">
                Comp. {formatCurrency(activeCompareAt)}
              </span>
            )}
          </div>

          <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-gray-600 bg-gray-100 px-2.5 py-1.5 shrink-0">
            <MapPin className="w-3 h-3 text-brand-red-600" />
            <span>{isSalonService ? 'In-Studio' : 'In-Store'}</span>
          </span>
        </div>
      </div>
    </article>
  );
}
