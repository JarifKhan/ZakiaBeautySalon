import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Sparkles, Tag, Scissors } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ProductCard } from '@/components/ProductCard';
import { FilterBar } from '@/components/FilterBar';
import { HeroSearchStrip } from '@/components/HeroSearchStrip';
import { WowDealsCarousel } from '@/components/WowDealsCarousel';
import { DealAlertsBanner } from '@/components/DealAlertsBanner';
import { getCategories, getProducts } from '@/lib/services/catalog';
import { getStoreSettings } from '@/lib/services/settings';
import { getStorefrontContent } from '@/lib/services/content';

export const instant = false;

interface HomePageProps {
  searchParams?: Promise<{
    sort?: string;
    sortBy?: string;
    size?: string;
    color?: string;
    price?: string;
    category?: string;
    search?: string;
    viewAll?: string;
  }>;
}

function interpolateTokens(text: string, threshold: number): string {
  return text.replace(/\{threshold\}/g, String(threshold));
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const resolvedParams = searchParams ? await searchParams : {};
  const size = resolvedParams.size;
  const color = resolvedParams.color;
  const priceParam = resolvedParams.price;
  const category = resolvedParams.category;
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

  const [categories, filteredProducts, allProducts, storeSettings, content] = await Promise.all([
    getCategories(),
    getProducts({
      categorySlug: category,
      size,
      color,
      minPrice,
      maxPrice,
      sortBy: 'featured',
      limit: isViewAll ? undefined : 12,
    }),
    getProducts({ sortBy: 'featured' }),
    getStoreSettings(),
    getStorefrontContent(),
  ]);

  const wowDeals = allProducts.slice(0, Math.max(4, content.wowDeals.maxItems || 12));
  const activeCircles = content.circleSection.items.filter((i) => i.is_active);
  const activePromos = content.promoSection.items.filter((i) => i.is_active);
  const activeStories = content.editorialStories.filter((s) => s.is_active);
  const activeLookbook = content.lookbook.items.filter((l) => l.is_active);

  // Split editorial stories cleanly around the WOW! Deals & Featured Arrivals sections
  const topStories = activeStories.slice(0, 2);
  const bottomStories = activeStories.slice(2);

  return (
    <div className="min-h-screen flex flex-col bg-white text-gray-900">
      <Header />

      <main className="flex-1 flex flex-col gap-10 md:gap-16 bg-white">
        {/* 1. RED QUICK-SEARCH BAR + FULL-BLEED EDITORIAL HERO */}
        <section className="relative w-full">
          {content.heroSearchStrip.enabled && (
            <HeroSearchStrip
              heading={content.heroSearchStrip.heading}
              placeholder={content.heroSearchStrip.placeholder}
              ctaLabel={content.heroSearchStrip.ctaLabel}
              ctaHref={content.heroSearchStrip.ctaHref}
            />
          )}

          <div className="relative isolate w-full overflow-hidden bg-gray-900 aspect-[4/5] sm:aspect-[16/10] lg:aspect-[1440/620] max-h-[78svh]">
            <Image
              src={
                content.hero.backgroundImage ||
                'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1920&q=80'
              }
              alt={content.hero.headline}
              fill
              priority
              sizes="100vw"
              unoptimized={Boolean(content.hero.backgroundImage?.startsWith('/uploads/'))}
              className="object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-3/4 bg-gradient-to-t from-black/90 via-black/50 to-transparent"
            />

            <div className="absolute inset-x-0 bottom-0 z-20 pb-10 sm:pb-14 lg:pb-16 px-4">
              <div className="mx-auto flex max-w-3xl flex-col items-center gap-3 sm:gap-4 text-center text-white">
                {content.hero.eyebrow && (
                  <span className="bg-brand-red-500 text-white text-[11px] sm:text-xs font-black uppercase tracking-[0.18em] px-4 py-1.5">
                    {content.hero.eyebrow}
                  </span>
                )}
                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight leading-none text-white">
                  {content.hero.headline}
                </h1>
                {content.hero.subtitle && (
                  <p className="text-sm sm:text-base text-gray-200 max-w-xl">
                    {content.hero.subtitle}
                  </p>
                )}
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  {content.hero.primaryCtaLabel && (
                    <Link
                      href={content.hero.primaryCtaHref || '/search'}
                      className="bg-brand-red-500 hover:bg-brand-red-600 text-white font-black uppercase tracking-wider text-xs sm:text-sm px-8 py-4 transition-colors min-h-11 inline-flex items-center gap-2"
                    >
                      <span>{content.hero.primaryCtaLabel}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  )}
                  {content.hero.secondaryCtaLabel && (
                    <Link
                      href={content.hero.secondaryCtaHref || '/categories/salon-services'}
                      className="bg-white hover:bg-gray-100 text-gray-900 font-black uppercase tracking-wider text-xs sm:text-sm px-8 py-4 transition-colors min-h-11 inline-flex items-center gap-2"
                    >
                      <Scissors className="w-4 h-4 text-brand-red-600" />
                      <span>{content.hero.secondaryCtaLabel}</span>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. DISCOVER DEALS — CIRCULAR CATEGORY ROW */}
        {content.circleSection.enabled && activeCircles.length > 0 && (
          <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 flex flex-col gap-5 md:gap-8">
            <div className="flex w-full items-center justify-between">
              <h2 className="text-2xl md:text-4xl font-black uppercase leading-tight text-gray-900 tracking-tight">
                {content.circleSection.heading}
              </h2>
            </div>

            <ul className="m-0 flex flex-nowrap md:grid md:grid-cols-4 lg:grid-cols-8 gap-3 md:gap-5 overflow-x-auto pb-2 hide-scrollbar">
              {activeCircles.map((item) => (
                <li key={item.id} className="w-20 sm:w-24 md:w-full shrink-0">
                  <Link href={item.href} className="group flex flex-col items-center">
                    <div className="relative aspect-square w-full overflow-hidden rounded-full bg-gray-100 border-2 border-transparent group-hover:border-brand-red-500 transition-colors">
                      {item.image && (
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="(max-width: 768px) 96px, 140px"
                          className="object-cover object-center group-hover:scale-105 transition-transform duration-300"
                        />
                      )}
                    </div>
                    <div className="mt-2.5 text-center text-xs md:text-sm font-black uppercase leading-tight text-gray-900 underline-offset-2 group-hover:underline group-hover:text-brand-red-600">
                      {item.name}
                    </div>
                  </Link>
                </li>
              ))}

              {content.circleSection.showAllDealsCircle && (
                <li className="w-20 sm:w-24 md:w-full shrink-0">
                  <Link href="/search" className="group flex flex-col items-center">
                    <span className="flex aspect-square w-full items-center justify-center rounded-full border-2 border-gray-200 bg-gray-100 group-hover:bg-brand-red-500 group-hover:border-brand-red-500 group-hover:text-white text-gray-900 transition-colors">
                      <ArrowRight className="w-6 h-6 sm:w-7 sm:h-7" />
                    </span>
                    <div className="mt-2.5 text-center text-xs md:text-sm font-black uppercase leading-tight text-gray-900 underline-offset-2 group-hover:underline group-hover:text-brand-red-600">
                      All Deals
                    </div>
                  </Link>
                </li>
              )}
            </ul>
          </section>
        )}

        {/* 3. PROMO TILES — RED & BLUE CARDS */}
        {content.promoSection.enabled && activePromos.length > 0 && (
          <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 flex flex-col gap-4 md:gap-6">
            <h2 className="text-2xl md:text-4xl lg:text-5xl font-black uppercase leading-tight text-gray-900 tracking-tight">
              {content.promoSection.heading}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
              {activePromos.map((tile) => {
                const isRed = tile.theme === 'red';
                return (
                  <div
                    key={tile.id}
                    className={`flex flex-col justify-between text-white px-5 py-7 sm:px-6 sm:py-8 ${
                      isRed ? 'bg-brand-red-500' : 'bg-brand-blue-600'
                    }`}
                  >
                    <div>
                      <h3 className="mb-2 text-2xl md:text-3xl font-black uppercase leading-tight text-white">
                        {interpolateTokens(tile.title, storeSettings.freeShippingThreshold)}
                      </h3>
                      <p className="text-sm text-white/95 leading-relaxed">
                        {interpolateTokens(tile.description, storeSettings.freeShippingThreshold)}
                      </p>
                    </div>
                    {tile.ctaLabel && (
                      <div className="pt-6">
                        <Link
                          href={tile.ctaHref || '/search'}
                          className={`inline-flex w-full md:w-auto items-center justify-center font-black uppercase text-xs tracking-wider px-7 py-3.5 transition-colors ${
                            isRed
                              ? 'bg-gray-900 hover:bg-black text-white'
                              : 'bg-white hover:bg-gray-100 text-gray-900'
                          }`}
                        >
                          {tile.ctaLabel}
                        </Link>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* 4. TOP EDITORIAL 2x2 COLLAGE STORIES */}
        {topStories.map((story) => {
          const imagesRight = story.imagePosition === 'right';
          return (
            <section
              key={story.id}
              className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-12 lg:gap-20 items-center"
            >
              <div className={`grid grid-cols-2 gap-2.5 ${imagesRight ? 'md:order-2' : ''}`}>
                {story.images.slice(0, 4).map((src, idx) => (
                  <Link
                    key={idx}
                    href={story.primaryCtaHref || '/search'}
                    className="relative aspect-square bg-[#EAEAEA] overflow-hidden block group"
                  >
                    {src && (
                      <Image
                        src={src}
                        alt={`${story.headline} preview ${idx + 1}`}
                        fill
                        sizes="(max-width: 768px) 50vw, 25vw"
                        className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      />
                    )}
                  </Link>
                ))}
              </div>

              <div className={`space-y-4 ${imagesRight ? 'md:order-1' : ''}`}>
                <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black uppercase leading-tight text-gray-900 tracking-tight">
                  {story.headline}
                </h2>
                <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                  {story.description}
                </p>
                <div className="pt-2 flex flex-wrap gap-3">
                  {story.primaryCtaLabel && (
                    <Link
                      href={story.primaryCtaHref || '/search'}
                      className="inline-flex items-center justify-center bg-gray-900 hover:bg-black text-white font-black uppercase text-xs sm:text-sm tracking-wider px-8 py-4 transition-colors"
                    >
                      {story.primaryCtaLabel}
                    </Link>
                  )}
                  {story.secondaryCtaLabel && story.secondaryCtaHref && (
                    <Link
                      href={story.secondaryCtaHref}
                      className="inline-flex items-center justify-center bg-brand-red-500 hover:bg-brand-red-600 text-white font-black uppercase text-xs sm:text-sm tracking-wider px-8 py-4 transition-colors"
                    >
                      {story.secondaryCtaLabel}
                    </Link>
                  )}
                </div>
              </div>
            </section>
          );
        })}

        {/* 5. FULL-BLEED RED "WOW! DEALS" HORIZONTAL CAROUSEL */}
        {content.wowDeals.enabled && (
          <WowDealsCarousel
            products={wowDeals}
            eyebrow={content.wowDeals.eyebrow}
            heading={content.wowDeals.heading}
            ctaLabel={content.wowDeals.ctaLabel}
            ctaHref={content.wowDeals.ctaHref}
          />
        )}

        {/* 6. INTERACTIVE CATALOG EXPLORER WITH FILTER BAR */}
        {content.featuredArrivals.enabled && (
          <section id="deals" className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-red-50 text-brand-red-600">
                  <Tag className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-gray-900">
                    {content.featuredArrivals.heading}
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-500">
                    {content.featuredArrivals.subtitle}
                  </p>
                </div>
              </div>
              <Link
                href="/search"
                className="text-xs font-black uppercase tracking-wider text-brand-red-600 hover:underline inline-flex items-center gap-1"
              >
                <span>Advanced Search</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <FilterBar
              categories={categories}
              totalProducts={filteredProducts.length}
              pageSize={12}
              showSort={false}
            />

            {filteredProducts.length === 0 ? (
              <div className="text-center py-16 bg-gray-50 border border-gray-200 space-y-3">
                <Sparkles className="w-9 h-9 text-gray-300 mx-auto" />
                <h3 className="text-base font-black uppercase text-gray-900">
                  No products match your selected filters
                </h3>
                <p className="text-xs text-gray-500 max-w-sm mx-auto">
                  Try adjusting your filters or clearing selections to explore our full catalog.
                </p>
                <Link
                  href="/"
                  className="inline-block mt-2 text-xs font-black uppercase text-brand-red-600 hover:underline"
                >
                  Clear all filters →
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </section>
        )}

        {/* 7. ADDITIONAL EDITORIAL 2x2 COLLAGE STORIES */}
        {bottomStories.map((story) => {
          const imagesRight = story.imagePosition === 'right';
          return (
            <section
              key={story.id}
              className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-12 lg:gap-20 items-center"
            >
              <div className={`grid grid-cols-2 gap-2.5 ${imagesRight ? 'md:order-2' : ''}`}>
                {story.images.slice(0, 4).map((src, idx) => (
                  <Link
                    key={idx}
                    href={story.primaryCtaHref || '/search'}
                    className="relative aspect-square bg-[#EAEAEA] overflow-hidden block group"
                  >
                    {src && (
                      <Image
                        src={src}
                        alt={`${story.headline} preview ${idx + 1}`}
                        fill
                        sizes="(max-width: 768px) 50vw, 25vw"
                        className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      />
                    )}
                  </Link>
                ))}
              </div>

              <div className={`space-y-4 ${imagesRight ? 'md:order-1' : ''}`}>
                <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black uppercase leading-tight text-gray-900 tracking-tight">
                  {story.headline}
                </h2>
                <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                  {story.description}
                </p>
                <div className="pt-2 flex flex-wrap gap-3">
                  {story.primaryCtaLabel && (
                    <Link
                      href={story.primaryCtaHref || '/search'}
                      className="inline-flex items-center justify-center bg-gray-900 hover:bg-black text-white font-black uppercase text-xs sm:text-sm tracking-wider px-8 py-4 transition-colors"
                    >
                      {story.primaryCtaLabel}
                    </Link>
                  )}
                  {story.secondaryCtaLabel && story.secondaryCtaHref && (
                    <Link
                      href={story.secondaryCtaHref}
                      className="inline-flex items-center justify-center border-2 border-gray-900 hover:bg-gray-900 hover:text-white text-gray-900 font-black uppercase text-xs sm:text-sm tracking-wider px-8 py-3.5 transition-colors"
                    >
                      {story.secondaryCtaLabel}
                    </Link>
                  )}
                </div>
              </div>
            </section>
          );
        })}

        {/* 8. "FOUND AT ZAKIA" COMMUNITY BENTO GRID + SUPER WOW STICKER */}
        {content.lookbook.enabled && activeLookbook.length > 0 && (
          <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 relative flex flex-col">
            <div className="flex flex-row items-end justify-between pb-5 md:pb-6 gap-4">
              <div>
                <h2 className="text-2xl md:text-4xl font-black uppercase tracking-tight text-gray-900">
                  {content.lookbook.heading}
                </h2>
                <p className="text-sm md:text-base text-gray-600 mt-1">
                  {content.lookbook.subtitlePrefix}{' '}
                  <strong className="text-gray-900">{content.lookbook.hashtag}</strong>
                </p>
              </div>
              <Link
                href={content.lookbook.viewAllHref || '/search'}
                className="text-xs sm:text-sm font-black uppercase text-brand-red-600 underline hover:no-underline shrink-0"
              >
                View All
              </Link>
            </div>

            <ul className="m-0 grid grid-cols-2 md:grid-cols-4 md:grid-rows-2 gap-2.5 md:gap-4">
              {activeLookbook.slice(0, 5).map((item, idx) => (
                <li
                  key={item.id}
                  className={`relative overflow-hidden bg-gray-100 group ${
                    idx === 0
                      ? 'col-span-2 row-span-2 aspect-square'
                      : 'col-span-1 aspect-square'
                  }`}
                >
                  <Link href={item.href} className="block relative w-full h-full">
                    {item.image && (
                      <Image
                        src={item.image}
                        alt={item.alt || item.handle}
                        fill
                        sizes={
                          idx === 0
                            ? '(max-width: 768px) 100vw, 50vw'
                            : '(max-width: 768px) 50vw, 25vw'
                        }
                        className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      />
                    )}
                    <span className="absolute bottom-0 left-0 bg-black px-2.5 py-1 text-xs md:text-sm font-bold text-white">
                      {item.handle}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>

            <div className="hidden md:flex flex-col items-center justify-center w-32 h-32 rounded-full bg-brand-red-500 text-white font-black uppercase shadow-xl absolute -bottom-5 right-6 lg:-right-4 rotate-[-6deg] border-4 border-white">
              <span className="text-xs tracking-wider leading-none">
                {content.lookbook.stickerTop}
              </span>
              <span className="text-3xl leading-none tracking-tight my-0.5">
                {content.lookbook.stickerMain}
              </span>
              <span className="text-xs tracking-wider leading-none">
                {content.lookbook.stickerBottom}
              </span>
            </div>
          </section>
        )}

        {/* 9. FULL-BLEED RED DEAL ALERTS BANNER */}
        {content.dealAlerts.enabled && (
          <DealAlertsBanner
            badge={content.dealAlerts.badge}
            headline={content.dealAlerts.headline}
            subtitle={content.dealAlerts.subtitle}
            buttonLabel={content.dealAlerts.buttonLabel}
          />
        )}

        {/* 10. PRICING & SAVINGS POLICY NOTE */}
        {content.disclaimer.enabled && (
          <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-8">
            <section className="pt-6 border-t border-gray-200 text-xs text-gray-500 leading-relaxed space-y-2">
              {content.disclaimer.paragraph1 && <p>{content.disclaimer.paragraph1}</p>}
              {content.disclaimer.paragraph2 && <p>{content.disclaimer.paragraph2}</p>}
            </section>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
