'use client';

import Link from 'next/link';
import { Sparkles, Truck, Scissors, ShieldCheck } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-gray-100 text-gray-900 py-10 md:py-12 border-t border-gray-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-10">
        {/* Top 4 White Value Pillar Cards (Exact Burlington Footer Pattern) */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 md:gap-4">
          <Link
            href="/search"
            className="group flex flex-col items-center justify-center gap-3.5 bg-white p-6 border border-gray-200/70 hover:border-brand-red-500 transition-colors text-center"
          >
            <div className="w-11 h-11 rounded-full bg-red-50 text-brand-red-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm md:text-base font-black uppercase text-gray-900 leading-tight">
                Designer Brands
              </h3>
              <span className="text-xs md:text-sm font-bold text-brand-red-600 underline group-hover:no-underline mt-1 inline-block">
                View deals
              </span>
            </div>
          </Link>

          <Link
            href="/categories/salon-services"
            className="group flex flex-col items-center justify-center gap-3.5 bg-white p-6 border border-gray-200/70 hover:border-brand-red-500 transition-colors text-center"
          >
            <div className="w-11 h-11 rounded-full bg-red-50 text-brand-red-600 flex items-center justify-center">
              <Scissors className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm md:text-base font-black uppercase text-gray-900 leading-tight">
                Beauty Studio
              </h3>
              <span className="text-xs md:text-sm font-bold text-brand-red-600 underline group-hover:no-underline mt-1 inline-block">
                Book salon
              </span>
            </div>
          </Link>

          <Link
            href="/categories/womens-clothing"
            className="group flex flex-col items-center justify-center gap-3.5 bg-white p-6 border border-gray-200/70 hover:border-brand-red-500 transition-colors text-center"
          >
            <div className="w-11 h-11 rounded-full bg-red-50 text-brand-red-600 flex items-center justify-center">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm md:text-base font-black uppercase text-gray-900 leading-tight">
                Fast U.S. Shipping
              </h3>
              <span className="text-xs md:text-sm font-bold text-brand-red-600 underline group-hover:no-underline mt-1 inline-block">
                Shop arrivals
              </span>
            </div>
          </Link>

          <Link
            href="/login"
            className="group flex flex-col items-center justify-center gap-3.5 bg-white p-6 border border-gray-200/70 hover:border-brand-red-500 transition-colors text-center"
          >
            <div className="w-11 h-11 rounded-full bg-red-50 text-brand-red-600 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm md:text-base font-black uppercase text-gray-900 leading-tight">
                Member Account
              </h3>
              <span className="text-xs md:text-sm font-bold text-brand-red-600 underline group-hover:no-underline mt-1 inline-block">
                Sign in
              </span>
            </div>
          </Link>
        </div>

        {/* Main Footer Directory */}
        <div className="pt-8 border-t border-gray-300 grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Brand Column */}
          <div className="md:col-span-4 space-y-3 text-left">
            <Link href="/" className="inline-flex flex-col leading-none">
              <span className="text-2xl font-black tracking-tight text-brand-red-500 uppercase">
                ZAKIA BEAUTY SALON
              </span>
              <span className="text-[10px] font-extrabold tracking-[0.16em] text-gray-800 uppercase mt-1">
                Deals. Brands. WOW!
              </span>
            </Link>
            <p className="text-xs text-gray-600 leading-relaxed max-w-sm">
              Your destination for designer South Asian &amp; contemporary fashion, 22K gold-plated Kundan jewelry, handcrafted footwear, clean cosmetics, and licensed in-studio beauty treatments.
            </p>
          </div>

          {/* 3 Link Columns */}
          <div className="md:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-6 text-left">
            <div>
              <h4 className="mb-3.5 text-sm font-black uppercase text-gray-900">
                Shop Departments
              </h4>
              <ul className="space-y-2.5 text-xs text-gray-600">
                <li>
                  <Link href="/categories/womens-clothing" className="hover:underline hover:text-gray-900">
                    Women&apos;s Fashion &amp; Suits
                  </Link>
                </li>
                <li>
                  <Link href="/categories/sarees" className="hover:underline hover:text-gray-900">
                    Banarasi &amp; Silk Sarees
                  </Link>
                </li>
                <li>
                  <Link href="/categories/mens-clothing" className="hover:underline hover:text-gray-900">
                    Men&apos;s Clothing &amp; Shirts
                  </Link>
                </li>
                <li>
                  <Link href="/categories/punjabi-kurtas" className="hover:underline hover:text-gray-900">
                    Punjabi &amp; Kurtas
                  </Link>
                </li>
                <li>
                  <Link href="/categories/jewelry-accessories" className="hover:underline hover:text-gray-900">
                    Kundan &amp; Bridal Jewelry
                  </Link>
                </li>
                <li>
                  <Link href="/categories/footwear" className="hover:underline hover:text-gray-900">
                    Shoes &amp; Juttis
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="mb-3.5 text-sm font-black uppercase text-gray-900">
                Beauty &amp; Salon
              </h4>
              <ul className="space-y-2.5 text-xs text-gray-600">
                <li>
                  <Link href="/categories/cosmetics" className="hover:underline hover:text-gray-900">
                    Cosmetics &amp; Skincare
                  </Link>
                </li>
                <li>
                  <Link href="/categories/makeup-products" className="hover:underline hover:text-gray-900">
                    Makeup &amp; Palettes
                  </Link>
                </li>
                <li>
                  <Link href="/categories/pedicure" className="hover:underline hover:text-gray-900">
                    Deluxe Spa Pedicures
                  </Link>
                </li>
                <li>
                  <Link href="/categories/eyebrow-grooming" className="hover:underline hover:text-gray-900">
                    Eyebrow Threading
                  </Link>
                </li>
                <li>
                  <Link href="/categories/salon-services" className="font-bold text-brand-red-600 hover:underline">
                    Book Studio Service →
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="mb-3.5 text-sm font-black uppercase text-gray-900">
                Account &amp; Care
              </h4>
              <ul className="space-y-2.5 text-xs text-gray-600">
                <li>
                  <Link href="/search" className="hover:underline hover:text-gray-900">
                    Search All Deals
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="hover:underline hover:text-gray-900">
                    Sign In / Register
                  </Link>
                </li>
                <li>
                  <Link href="/orders" className="hover:underline hover:text-gray-900">
                    Track My Orders
                  </Link>
                </li>
                <li>
                  <Link href="/profile" className="hover:underline hover:text-gray-900">
                    My Profile
                  </Link>
                </li>
                <li>
                  <Link href="/admin" className="hover:underline hover:text-gray-900">
                    Admin Operations Portal
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-6 border-t border-gray-300 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-500">
          <p>© 2026 ZAKIA BEAUTY SALON. All Rights Reserved.</p>
          <p>In-Store Designer Deals · Licensed Beauty Studio Appointments</p>
        </div>
      </div>
    </footer>
  );
}
