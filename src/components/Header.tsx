'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Home,
  ShieldCheck,
  Menu,
  X,
  ChevronDown,
  User as UserIcon,
  LogOut,
  Search,
  Scissors,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { SearchBar } from './SearchBar';

interface SubcategoryNavItem {
  name: string;
  slug: string;
  image: string;
  href?: string;
}

interface DepartmentNavItem {
  name: string;
  slug: string;
  href?: string;
  subcategories: SubcategoryNavItem[];
}

const DEPARTMENTS: DepartmentNavItem[] = [
  {
    name: 'Deals',
    slug: 'womens-clothing',
    href: '/#wow-deals',
    subcategories: [
      {
        name: 'All Deals',
        slug: 'womens-clothing',
        href: '/search',
        image: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=160&q=75',
      },
      {
        name: 'Banarasi & Silk Sarees',
        slug: 'sarees',
        image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=160&q=75',
      },
      {
        name: 'Kundan Bridal Jewelry',
        slug: 'jewelry',
        image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=160&q=75',
      },
      {
        name: 'Cosmetics & Skincare',
        slug: 'cosmetics',
        image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=160&q=75',
      },
      {
        name: 'In-Studio Salon Deals',
        slug: 'salon-services',
        image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=160&q=75',
      },
    ],
  },
  {
    name: "Women's",
    slug: 'womens-clothing',
    subcategories: [
      {
        name: 'Three-Piece Suits',
        slug: 'three-piece-suits',
        image: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=160&q=75',
      },
      {
        name: 'Sarees',
        slug: 'sarees',
        image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=160&q=75',
      },
      {
        name: 'Petticoats',
        slug: 'petticoats',
        image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=160&q=75',
      },
      {
        name: 'Blouses',
        slug: 'blouses',
        image: 'https://images.unsplash.com/photo-1564257631407-4deb1f99d992?auto=format&fit=crop&w=160&q=75',
      },
      {
        name: 'Maxi Dresses',
        slug: 'maxi-dresses',
        image: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=160&q=75',
      },
      {
        name: 'One-Piece Dresses',
        slug: 'one-piece-dresses',
        image: 'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=160&q=75',
      },
      {
        name: 'Leggings',
        slug: 'leggings',
        image: 'https://images.unsplash.com/photo-1506629082955-511b1aa562c8?auto=format&fit=crop&w=160&q=75',
      },
    ],
  },
  {
    name: "Men's",
    slug: 'mens-clothing',
    subcategories: [
      {
        name: 'Shirts',
        slug: 'mens-shirts',
        image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=160&q=75',
      },
      {
        name: 'Pants & Trousers',
        slug: 'pants-trousers',
        image: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=160&q=75',
      },
      {
        name: 'Punjabi & Kurtas',
        slug: 'punjabi-kurtas',
        image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=160&q=75',
      },
    ],
  },
  {
    name: 'Jewelry',
    slug: 'jewelry-accessories',
    subcategories: [
      {
        name: 'Fine & Fashion Jewelry',
        slug: 'jewelry',
        image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=160&q=75',
      },
    ],
  },
  {
    name: 'Footwear',
    slug: 'footwear',
    subcategories: [
      {
        name: 'Shoes & Juttis',
        slug: 'shoes',
        image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=160&q=75',
      },
    ],
  },
  {
    name: 'Beauty',
    slug: 'cosmetics-beauty',
    subcategories: [
      {
        name: 'Cosmetics & Skincare',
        slug: 'cosmetics',
        image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=160&q=75',
      },
      {
        name: 'Makeup Products',
        slug: 'makeup-products',
        image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=160&q=75',
      },
    ],
  },
  {
    name: 'Salon Services',
    slug: 'salon-services',
    subcategories: [
      {
        name: 'Pedicure & Foot Care',
        slug: 'pedicure',
        image: 'https://images.unsplash.com/photo-1519415510236-718bdfcd89c8?auto=format&fit=crop&w=160&q=75',
      },
      {
        name: 'Eyebrow Grooming',
        slug: 'eyebrow-grooming',
        image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=160&q=75',
      },
    ],
  },
];

interface HeaderProps {
  variant?: 'storefront' | 'account';
}

const ANNOUNCEMENT_DISMISSED_KEY = 'zakia_announcement_dismissed';
let announcementDismissedInSession = false;

export function Header({ variant = 'storefront' }: HeaderProps = {}) {
  const [announcementOpen, setAnnouncementOpen] = useState(
    () => !announcementDismissedInSession
  );
  const [announcementConfig, setAnnouncementConfig] = useState<{
    enabled: boolean;
    message: string;
    ctaLabel: string;
    ctaHref: string;
  } | null>(null);
  const [freeShippingThreshold, setFreeShippingThreshold] = useState(75);
  const [isFreeShippingEnabled, setIsFreeShippingEnabled] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [expandedMobileDept, setExpandedMobileDept] = useState<string | null>(null);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const { user, loading: authLoading, isAuthenticated, isAdmin, signOut } = useAuth();

  const isAccountPage = variant === 'account';

  useEffect(() => {
    let isMounted = true;

    Promise.resolve().then(() => {
      if (!isMounted) return;
      try {
        if (sessionStorage.getItem(ANNOUNCEMENT_DISMISSED_KEY) === 'true') {
          announcementDismissedInSession = true;
          setAnnouncementOpen(false);
        }
      } catch {
        // Ignore storage errors
      }
    });

    fetch('/api/settings')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (isMounted && data) {
          setFreeShippingThreshold(data.freeShippingThreshold ?? 75);
          setIsFreeShippingEnabled(Boolean(data.isFreeShippingEnabled));
        }
      })
      .catch(() => {
        // Retain defaults
      });

    fetch('/api/content')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (isMounted && data?.announcement) {
          setAnnouncementConfig(data.announcement);
        }
      })
      .catch(() => {
        // Retain default announcement
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const dismissAnnouncement = () => {
    announcementDismissedInSession = true;
    setAnnouncementOpen(false);
    try {
      sessionStorage.setItem(ANNOUNCEMENT_DISMISSED_KEY, 'true');
    } catch {
      // Ignore storage errors
    }
  };

  const toggleMobileDept = (slug: string) => {
    setExpandedMobileDept(expandedMobileDept === slug ? null : slug);
  };

  const renderUserDropdown = () => (
    <>
      <div
        className="fixed inset-0 z-40"
        onClick={() => setUserDropdownOpen(false)}
      />
      <div className="absolute right-0 mt-2 w-56 bg-white border border-gray-200 rounded-xl shadow-xl py-2 z-50 text-xs animate-in fade-in zoom-in-95 duration-150">
        <div className="px-3.5 py-2.5 border-b border-gray-100">
          <p className="text-[11px] text-gray-400">Signed in as</p>
          <p className="font-medium text-gray-900 truncate">
            {user?.email || 'Account'}
          </p>
          {isAdmin && (
            <div className="mt-1 flex items-center gap-1.5">
              <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                Admin
              </span>
            </div>
          )}
        </div>

        <Link
          href="/"
          onClick={() => setUserDropdownOpen(false)}
          className="flex items-center gap-2 px-3.5 py-2 text-gray-700 hover:bg-gray-50 transition-colors"
        >
          <Home className="w-3.5 h-3.5 text-gray-500" />
          <span>Storefront Home</span>
        </Link>

        <Link
          href="/profile"
          onClick={() => setUserDropdownOpen(false)}
          className="flex items-center gap-2 px-3.5 py-2 text-gray-700 hover:bg-gray-50 transition-colors"
        >
          <UserIcon className="w-3.5 h-3.5 text-gray-500" />
          <span>My Profile</span>
        </Link>

        {isAdmin && (
          <Link
            href="/admin"
            onClick={() => setUserDropdownOpen(false)}
            className="flex items-center gap-2 px-3.5 py-2 text-emerald-700 font-semibold hover:bg-emerald-50 transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Admin Portal</span>
          </Link>
        )}

        <div className="my-1 border-t border-gray-100" />

        <button
          type="button"
          onClick={() => {
            setUserDropdownOpen(false);
            signOut({ redirectTo: '/' });
          }}
          className="w-full flex items-center gap-2 px-3.5 py-2 text-red-600 hover:bg-red-50 transition-colors text-left cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </>
  );

  // Minimalist account header for /profile, /account, /orders
  if (isAccountPage) {
    return (
      <>
        <header className="w-full bg-white border-b border-gray-200 py-5 px-4 sm:px-6">
          <div className="max-w-[1160px] mx-auto flex items-center justify-between gap-3">
            <Link href="/" className="flex flex-col">
              <span className="text-xl sm:text-2xl font-black tracking-tight text-brand-red-500 uppercase whitespace-nowrap">
                ZAKIA BEAUTY SALON
              </span>
              <span className="text-[10px] tracking-widest text-gray-600 font-bold -mt-0.5 uppercase">
                Deals. Brands. WOW!
              </span>
            </Link>

            <div className="flex items-center gap-2 sm:gap-3">
              {!authLoading && isAdmin && (
                <Link
                  href="/admin"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-medium rounded-full transition-all shadow-2xs border border-zinc-800"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Admin Portal</span>
                </Link>
              )}

              <div className="relative">
                {!authLoading && isAuthenticated ? (
                  <div>
                    <button
                      type="button"
                      onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                      className="w-9 h-9 rounded-full border border-gray-400 text-gray-800 flex items-center justify-center hover:bg-gray-50 transition-colors cursor-pointer text-sm font-bold uppercase"
                      aria-label="User Account"
                      title={user?.email || 'Account'}
                    >
                      {user?.email?.charAt(0)?.toUpperCase() || 'U'}
                    </button>
                    {userDropdownOpen && renderUserDropdown()}
                  </div>
                ) : (
                  <Link
                    href="/login"
                    className="w-9 h-9 rounded-full border border-gray-300 text-gray-700 flex items-center justify-center hover:bg-gray-50 transition-colors"
                    title="Sign in"
                  >
                    <UserIcon className="w-[18px] h-[18px] stroke-[1.8]" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        </header>
      </>
    );
  }

  return (
    <>
      <header
        aria-label="Main navigation and site menu"
        className="sticky top-0 z-40 w-full border-b border-gray-200 bg-white md:border-b-0"
      >
        {/* 1. Dismissible Burlington-Style Red Announcement Bar (Dynamically Managed in /admin/content) */}
        {announcementOpen && (announcementConfig ? announcementConfig.enabled : true) && (
          <div id="announcement-bar" className="w-full bg-brand-red-500 text-white py-2.5 px-4">
            <div className="max-w-7xl mx-auto relative flex items-center justify-start md:justify-center pr-8 md:pr-0">
              <span className="text-xs md:text-sm font-medium tracking-wide flex items-center gap-1.5 flex-wrap">
                <Sparkles className="w-3.5 h-3.5 shrink-0 hidden sm:inline" />
                {announcementConfig ? (
                  <>
                    <span>
                      {announcementConfig.message.replace(
                        /\{threshold\}/g,
                        String(freeShippingThreshold)
                      )}
                    </span>
                    {announcementConfig.ctaLabel && announcementConfig.ctaHref && (
                      <>
                        <span>–</span>
                        <Link
                          href={announcementConfig.ctaHref}
                          onClick={dismissAnnouncement}
                          className="underline hover:no-underline font-semibold"
                        >
                          {announcementConfig.ctaLabel}
                        </Link>
                      </>
                    )}
                  </>
                ) : isFreeShippingEnabled ? (
                  <>
                    <span>
                      FREE U.S. shipping on orders over ${freeShippingThreshold} – Up to 60% off designer MSRP
                    </span>
                    <span>–</span>
                    <Link
                      href="/search"
                      onClick={dismissAnnouncement}
                      className="underline hover:no-underline font-semibold"
                    >
                      Explore Deals
                    </Link>
                  </>
                ) : (
                  <>
                    <span>
                      Designer Apparel, Fine Jewelry &amp; In-Studio Salon Services – Up to 60% off MSRP
                    </span>
                    <span>–</span>
                    <Link
                      href="/categories/salon-services"
                      onClick={dismissAnnouncement}
                      className="underline hover:no-underline font-semibold"
                    >
                      Book Studio
                    </Link>
                  </>
                )}
              </span>
              <button
                type="button"
                onClick={dismissAnnouncement}
                aria-label="Close Announcement"
                className="absolute right-0 top-1/2 -translate-y-1/2 p-1 text-white/90 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* 2. Main Header Row: Logo | Full-Width Search Bar | Studio CTA + Account + Bag */}
        <div className="relative z-20 w-full bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-3 md:gap-5">
            {/* Brand Wordmark */}
            <div className="shrink-0">
              <Link href="/" title="Zakia Beauty Salon" className="flex flex-col leading-none">
                <span className="text-xl sm:text-2xl lg:text-[26px] font-bold tracking-tight text-brand-red-500 uppercase whitespace-nowrap">
                  ZAKIA
                </span>
                <span className="text-[11px] sm:text-xs font-medium tracking-[0.14em] text-gray-900 uppercase mt-0.5 whitespace-nowrap">
                  Beauty Salon
                </span>
              </Link>
            </div>

            {/* Desktop Full-Width Industry-Standard Search Bar */}
            <div className="hidden md:block flex-1 max-w-2xl">
              <SearchBar />
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              {/* Mobile Search Trigger */}
              <button
                type="button"
                onClick={() => {
                  setMobileSearchOpen((prev) => !prev);
                  setMobileMenuOpen(false);
                }}
                aria-label="Search Zakia Beauty Salon"
                className="md:hidden p-2 text-gray-900 hover:text-brand-red-600 transition-colors cursor-pointer"
              >
                {mobileSearchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
              </button>

              {/* Desktop Book Salon Primary Red Button */}
              <Link
                href="/categories/salon-services"
                className="hidden lg:inline-flex items-center gap-2 bg-brand-red-500 hover:bg-brand-red-600 text-white font-semibold uppercase text-xs tracking-wider px-4 py-3 transition-colors whitespace-nowrap"
              >
                <Scissors className="w-3.5 h-3.5" />
                <span>Book Salon</span>
              </Link>

              {/* Admin Portal Pill (when signed in as Admin) */}
              {!authLoading && isAdmin && (
                <Link
                  href="/admin"
                  className="hidden xl:inline-flex items-center gap-1.5 px-3 py-2 bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-semibold uppercase tracking-wider transition-colors"
                  title="Admin Portal"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Admin</span>
                </Link>
              )}

              {/* Account Sign In / Profile Dropdown */}
              <div className="relative">
                {!authLoading && isAuthenticated ? (
                  <div>
                    <button
                      type="button"
                      onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                      className="p-2 hover:bg-gray-100 rounded-md transition-colors flex items-center gap-1 cursor-pointer text-gray-900"
                      aria-label="User Account"
                      title={user?.email || 'Account'}
                    >
                      <UserIcon className="w-5 h-5" />
                      <ChevronDown className="w-3 h-3 text-gray-500 hidden sm:block" />
                    </button>
                    {userDropdownOpen && renderUserDropdown()}
                  </div>
                ) : (
                  <Link
                    href="/login"
                    className="p-2 hover:bg-gray-100 rounded-md transition-colors flex items-center gap-1.5 text-gray-900"
                    aria-label="Sign In or Create Account"
                    title="Sign In"
                  >
                    <UserIcon className="w-5 h-5" />
                    <span className="hidden sm:inline text-xs font-semibold uppercase tracking-wide">
                      Sign In
                    </span>
                  </Link>
                )}
              </div>

              {/* Mobile Menu Toggle */}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen((prev) => !prev);
                  setMobileSearchOpen(false);
                }}
                className="md:hidden p-2 text-gray-900 hover:text-brand-red-600 transition-colors cursor-pointer"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Expandable Search Bar */}
          {mobileSearchOpen && (
            <div className="md:hidden border-t border-gray-200 bg-white px-4 py-3">
              <SearchBar
                autoFocus
                onNavigate={() => setMobileSearchOpen(false)}
              />
            </div>
          )}
        </div>

        {/* 3. Burlington-Style Full-Width Department Navigation Strip (Desktop) */}
        <nav className="hidden md:block bg-white relative w-full border-y border-gray-200 z-10">
          <ul className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between m-0">
            {DEPARTMENTS.map((dept) => (
              <li key={dept.name} className="relative group">
                <Link
                  href={dept.href || `/categories/${dept.slug}`}
                  className="py-3.5 px-2 lg:px-3 text-xs lg:text-sm font-semibold uppercase tracking-wide text-gray-900 hover:text-brand-red-600 transition-colors flex items-center gap-1.5 whitespace-nowrap"
                >
                  <span>{dept.name}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-gray-400 group-hover:text-brand-red-600 transition-transform group-hover:rotate-180" />
                </Link>

                {/* Burlington-style Subcategory Dropdown with Round Thumbnails */}
                <ul className="invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 transition-all duration-150 absolute left-0 top-full w-64 bg-white border border-gray-200 shadow-xl z-50 py-1">
                  {dept.subcategories.map((sub) => (
                    <li key={sub.name} className="px-4">
                      <Link
                        href={sub.href || `/categories/${sub.slug}`}
                        className="group/navitem flex items-center gap-3.5 py-2.5 border-b border-gray-200 last:border-b-0"
                      >
                        <div className="relative w-9 h-9 rounded-full overflow-hidden bg-gray-100 shrink-0 border border-gray-200">
                          <Image
                            src={sub.image}
                            alt={sub.name}
                            fill
                            sizes="36px"
                            className="object-cover"
                          />
                        </div>
                        <span className="text-xs font-medium uppercase tracking-wide text-gray-900 group-hover/navitem:text-brand-red-600 group-hover/navitem:underline">
                          {sub.name}
                        </span>
                      </Link>
                    </li>
                  ))}
                  <li className="px-4 py-2.5 bg-gray-50 border-t border-gray-200">
                    <Link
                      href={dept.href || `/categories/${dept.slug}`}
                      className="text-xs font-semibold uppercase text-brand-red-600 hover:underline flex items-center justify-between"
                    >
                      <span>Shop All {dept.name}</span>
                      <span>→</span>
                    </Link>
                  </li>
                </ul>
              </li>
            ))}
          </ul>
        </nav>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 bg-white text-gray-900 px-4 pt-3 pb-6 max-h-[80vh] overflow-y-auto space-y-1">
            {DEPARTMENTS.map((dept) => {
              const isExpanded = expandedMobileDept === dept.name;
              return (
                <div key={dept.name} className="border-b border-gray-100 pb-1">
                  <div className="flex items-center justify-between py-2.5">
                    <Link
                      href={dept.href || `/categories/${dept.slug}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className="font-semibold text-sm uppercase tracking-wide text-gray-900 hover:text-brand-red-600"
                    >
                      {dept.name}
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleMobileDept(dept.name)}
                      className="p-1 text-gray-500 hover:text-gray-900"
                      aria-label={`Toggle ${dept.name} subcategories`}
                    >
                      <ChevronDown
                        className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                      />
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="pl-3 pb-2 space-y-1 bg-gray-50 py-2 my-1">
                      {dept.subcategories.map((sub) => (
                        <Link
                          key={sub.name}
                          href={sub.href || `/categories/${sub.slug}`}
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center gap-2.5 px-2 py-1.5 text-xs font-medium uppercase text-gray-700 hover:text-brand-red-600"
                        >
                          <span>{sub.name}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            <div className="pt-3 space-y-2">
              {!authLoading && isAuthenticated ? (
                <>
                  <Link
                    href="/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 text-xs font-bold uppercase text-gray-800 py-2"
                  >
                    <UserIcon className="w-4 h-4 text-gray-500" />
                    <span>My Profile ({user?.email})</span>
                  </Link>
                  {isAdmin && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-2 text-xs font-bold uppercase text-emerald-700 py-2"
                    >
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      <span>Admin Portal →</span>
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      signOut({ redirectTo: '/' });
                    }}
                    className="flex items-center gap-2 text-xs font-bold uppercase text-red-600 py-2 w-full text-left"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 text-xs font-bold uppercase text-gray-800 py-2"
                >
                  <UserIcon className="w-4 h-4 text-gray-500" />
                  <span>Sign In / Create Account</span>
                </Link>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}
