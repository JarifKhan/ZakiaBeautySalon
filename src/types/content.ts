export interface CircleCategoryItem {
  id: string;
  name: string;
  href: string;
  image: string;
  is_active: boolean;
}

export interface PromoTileItem {
  id: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  theme: 'red' | 'blue';
  is_active: boolean;
}

export interface EditorialStoryItem {
  id: string;
  headline: string;
  description: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  imagePosition: 'left' | 'right';
  images: string[];
  is_active: boolean;
}

export interface LookbookTileItem {
  id: string;
  handle: string;
  href: string;
  image: string;
  alt: string;
  is_active: boolean;
}

export interface StorefrontContent {
  announcement: {
    enabled: boolean;
    message: string; // Supports {threshold} placeholder for dynamic shipping threshold
    ctaLabel: string;
    ctaHref: string;
  };
  heroSearchStrip: {
    enabled: boolean;
    heading: string;
    placeholder: string;
    ctaLabel: string;
    ctaHref: string;
  };
  hero: {
    eyebrow: string;
    headline: string;
    subtitle: string;
    backgroundImage: string;
    primaryCtaLabel: string;
    primaryCtaHref: string;
    secondaryCtaLabel: string;
    secondaryCtaHref: string;
  };
  circleSection: {
    enabled: boolean;
    heading: string;
    showAllDealsCircle: boolean;
    items: CircleCategoryItem[];
  };
  promoSection: {
    enabled: boolean;
    heading: string;
    items: PromoTileItem[];
  };
  editorialStories: EditorialStoryItem[];
  wowDeals: {
    enabled: boolean;
    eyebrow: string;
    heading: string;
    ctaLabel: string;
    ctaHref: string;
    maxItems: number;
  };
  featuredArrivals: {
    enabled: boolean;
    heading: string;
    subtitle: string;
  };
  lookbook: {
    enabled: boolean;
    heading: string;
    hashtag: string;
    subtitlePrefix: string;
    viewAllHref: string;
    stickerTop: string;
    stickerMain: string;
    stickerBottom: string;
    items: LookbookTileItem[];
  };
  dealAlerts: {
    enabled: boolean;
    badge: string;
    headline: string;
    subtitle: string;
    buttonLabel: string;
  };
  disclaimer: {
    enabled: boolean;
    paragraph1: string;
    paragraph2: string;
  };
  updatedAt: string;
}

export const DEFAULT_STOREFRONT_CONTENT: StorefrontContent = {
  announcement: {
    enabled: true,
    message: 'FREE U.S. shipping on orders over ${threshold} – Up to 60% off designer MSRP',
    ctaLabel: 'Explore Deals',
    ctaHref: '/search',
  },
  heroSearchStrip: {
    enabled: true,
    heading: 'Find your next WOW! deal',
    placeholder: 'Search sarees, 3-piece suits, Kundan jewelry, pedicure...',
    ctaLabel: 'Book Salon',
    ctaHref: '/categories/salon-services',
  },
  hero: {
    eyebrow: 'Deals. Brands. WOW! Up to 60% Off MSRP',
    headline: 'DESIGNER APPAREL, JEWELRY & SALON',
    subtitle:
      'Banarasi silk sarees, embroidered 3-piece suits, tailored menswear, Kundan bridal sets, clean cosmetics, and licensed studio beauty treatments.',
    backgroundImage:
      'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1920&q=80',
    primaryCtaLabel: 'Shop All Deals',
    primaryCtaHref: '/search',
    secondaryCtaLabel: 'Book Salon Service',
    secondaryCtaHref: '/categories/salon-services',
  },
  circleSection: {
    enabled: true,
    heading: 'Discover deals online & in-studio',
    showAllDealsCircle: true,
    items: [
      {
        id: 'circle-womens',
        name: "Women's",
        href: '/categories/womens-clothing',
        image:
          'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=400&q=80',
        is_active: true,
      },
      {
        id: 'circle-sarees',
        name: 'Sarees',
        href: '/categories/sarees',
        image:
          'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=400&q=80',
        is_active: true,
      },
      {
        id: 'circle-mens',
        name: "Men's",
        href: '/categories/mens-clothing',
        image:
          'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=400&q=80',
        is_active: true,
      },
      {
        id: 'circle-jewelry',
        name: 'Jewelry',
        href: '/categories/jewelry-accessories',
        image:
          'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=400&q=80',
        is_active: true,
      },
      {
        id: 'circle-beauty',
        name: 'Beauty',
        href: '/categories/cosmetics-beauty',
        image:
          'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=400&q=80',
        is_active: true,
      },
      {
        id: 'circle-footwear',
        name: 'Footwear',
        href: '/categories/footwear',
        image:
          'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=400&q=80',
        is_active: true,
      },
      {
        id: 'circle-salon',
        name: 'Salon',
        href: '/categories/salon-services',
        image:
          'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=400&q=80',
        is_active: true,
      },
    ],
  },
  promoSection: {
    enabled: true,
    heading: 'Shop More. Save More.',
    items: [
      {
        id: 'promo-shipping',
        title: 'Free U.S. Shipping Over ${threshold}',
        description:
          'Nationwide tracked delivery on apparel, bridal jewelry, footwear, and beauty essentials.',
        ctaLabel: 'Shop Deals',
        ctaHref: '/search',
        theme: 'red',
        is_active: true,
      },
      {
        id: 'promo-msrp',
        title: 'Up To 60% Off Department Store MSRP',
        description:
          'Authentic Banarasi silks, artisan 3-piece suits, and 22K gold-plated Kundan sets for less.',
        ctaLabel: 'Explore Fashion',
        ctaHref: '/categories/womens-clothing',
        theme: 'blue',
        is_active: true,
      },
      {
        id: 'promo-salon',
        title: 'In-Studio Salon & Beauty Lounge',
        description:
          'Relaxing botanical spa pedicures and master organic cotton eyebrow threading by licensed stylists.',
        ctaLabel: 'Book Studio',
        ctaHref: '/categories/salon-services',
        theme: 'red',
        is_active: true,
      },
      {
        id: 'promo-pay',
        title: 'Fresh Arrivals Every Week In-Store',
        description:
          'New designer shipments arrive regularly—visit our showroom and studio early for the best selection.',
        ctaLabel: 'Create Account',
        ctaHref: '/login',
        theme: 'blue',
        is_active: true,
      },
    ],
  },
  editorialStories: [
    {
      id: 'story-womens',
      headline: 'HERITAGE SILKS & DESIGNER SUITS',
      description:
        'From hand-embroidered Chanderi three-piece suits to pure Banarasi Katan sarees and flowy maxi dresses, discover boutique South Asian and contemporary silhouettes crafted to turn heads—without department store markups.',
      primaryCtaLabel: "Women's Fashion Deals",
      primaryCtaHref: '/categories/womens-clothing',
      imagePosition: 'left',
      images: [
        'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=600&q=80',
      ],
      is_active: true,
    },
    {
      id: 'story-beauty',
      headline: 'MOST BEAUTIFUL TIME OF THE YEAR',
      description:
        'We have the prestige skincare serums, velvet matte eyeshadow palettes, and licensed in-studio beauty services you crave. Book our signature botanical dead sea salt spa pedicure or precision organic cotton eyebrow threading and glow without overspending.',
      primaryCtaLabel: 'Beauty Deals',
      primaryCtaHref: '/categories/cosmetics-beauty',
      secondaryCtaLabel: 'Salon Services',
      secondaryCtaHref: '/categories/salon-services',
      imagePosition: 'right',
      images: [
        'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1519415510236-718bdfcd89c8?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=600&q=80',
      ],
      is_active: true,
    },
    {
      id: 'story-mens-jewelry',
      headline: 'FESTIVE MENSWEAR & BRIDAL JEWELRY',
      description:
        'Dress up every celebration with hand-embroidered jacquard silk Panjabis, non-iron Egyptian cotton dress shirts, handcrafted 22K gold-plated Kundan bridal chokers, and embroidered velvet Mojari juttis—all priced well below traditional retail.',
      primaryCtaLabel: "Men's Deals",
      primaryCtaHref: '/categories/mens-clothing',
      secondaryCtaLabel: 'Jewelry Deals',
      secondaryCtaHref: '/categories/jewelry-accessories',
      imagePosition: 'left',
      images: [
        'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=600&q=80',
      ],
      is_active: true,
    },
  ],
  wowDeals: {
    enabled: true,
    eyebrow: 'WOW!',
    heading: 'Deals at Zakia Beauty Salon',
    ctaLabel: 'All Deals',
    ctaHref: '/search',
    maxItems: 12,
  },
  featuredArrivals: {
    enabled: true,
    heading: 'Featured Boutique Arrivals',
    subtitle: 'Filter by department, size, color, or price to find your perfect match.',
  },
  lookbook: {
    enabled: true,
    heading: 'FOUND AT ZAKIA',
    subtitlePrefix: 'Share your favorite boutique & salon looks with',
    hashtag: '#ZakiaBeautyDeals',
    viewAllHref: '/search',
    stickerTop: 'Super',
    stickerMain: 'WOW',
    stickerBottom: 'Finds',
    items: [
      {
        id: 'look-1',
        handle: '@zakiabridal',
        href: '/categories/sarees',
        image:
          'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=80',
        alt: 'Banarasi silk saree editorial look',
        is_active: true,
      },
      {
        id: 'look-2',
        handle: '@zakiabeauty',
        href: '/categories/cosmetics-beauty',
        image:
          'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=600&q=80',
        alt: 'Prestige cosmetics and makeup palette',
        is_active: true,
      },
      {
        id: 'look-3',
        handle: '@zakiastudio',
        href: '/categories/salon-services',
        image:
          'https://images.unsplash.com/photo-1519415510236-718bdfcd89c8?auto=format&fit=crop&w=600&q=80',
        alt: 'Deluxe spa pedicure treatment',
        is_active: true,
      },
      {
        id: 'look-4',
        handle: '@zakiajewelry',
        href: '/categories/jewelry-accessories',
        image:
          'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=600&q=80',
        alt: 'Handcrafted 22K gold-plated Kundan bridal jewelry',
        is_active: true,
      },
      {
        id: 'look-5',
        handle: '@zakiamenswear',
        href: '/categories/mens-clothing',
        image:
          'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=600&q=80',
        alt: 'Tailored menswear and festive kurtas',
        is_active: true,
      },
    ],
  },
  dealAlerts: {
    enabled: true,
    badge: 'Zakia Deal Alerts',
    headline: 'BE THE FIRST TO SCORE NEW WOW! FINDS',
    subtitle:
      'Sign up for weekly designer markdowns, Banarasi silk restocks, Kundan jewelry drops, and exclusive salon spa offers.',
    buttonLabel: 'Sign Up',
  },
  disclaimer: {
    enabled: true,
    paragraph1:
      '*Styles, selections, availability, and promotional pricing may vary. Compare-at MSRP savings percentages reflect estimated full-price department store retail values for similar designer merchandise. Supplies are limited and curated arrivals rotate regularly.',
    paragraph2:
      'In-studio salon services (Spa Pedicures and Eyebrow Threading) can be reserved online with Cash on Delivery, Bank Transfer, or in-studio settlement.',
  },
  updatedAt: '2026-01-01T00:00:00.000Z',
};
