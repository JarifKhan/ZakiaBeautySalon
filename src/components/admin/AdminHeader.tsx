'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Plus, ExternalLink, ShieldCheck, LogOut, User as UserIcon } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

interface AdminHeaderProps {
  onOpenMobileSidebar?: () => void;
}

export function AdminHeader({ onOpenMobileSidebar }: AdminHeaderProps = {}) {
  const pathname = usePathname();
  const { user, signOut, permissions } = useAuth();
  const isProductsPage = pathname === '/admin/products';

  return (
    <header className="bg-white border-b border-zinc-200 sticky top-0 z-30 px-3.5 sm:px-6 py-2.5 sm:py-3.5 transition-all">
      <div className="flex items-center justify-between gap-3">
        {/* Left Side: Mobile Menu Button + Title */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            className="lg:hidden p-1.5 -ml-1 text-zinc-700 hover:text-black rounded-lg hover:bg-zinc-100 transition-colors cursor-pointer shrink-0"
            aria-label="Open navigation sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base lg:text-lg font-bold tracking-tight text-zinc-900 truncate">
                Zakia Beauty Salon Admin
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                <ShieldCheck className="w-3 h-3 text-emerald-600" />
                Live Control Center
              </span>
            </div>
            <p className="hidden md:block text-xs text-zinc-500 mt-0.5 truncate">
              Live orders, customer records, inventory, and store settings.
            </p>
          </div>
        </div>

        {/* Right Side: Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-zinc-700 bg-zinc-100 hover:bg-zinc-200 rounded-md transition-colors"
            title="Open storefront in new tab"
          >
            <span className="hidden sm:inline">Live Store</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          {!isProductsPage && permissions.can_manage_products && (
            <Link
              href="/admin/products"
              className="inline-flex items-center gap-1 px-2.5 sm:px-3.5 py-1.5 text-xs font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-md transition-colors shadow-xs"
              title="Manage products"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Manage products</span>
            </Link>
          )}

          <div className="w-px h-5 bg-zinc-200 mx-0.5 sm:mx-1 hidden sm:block" />

          {/* User Profile & Sign Out */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="hidden xl:flex flex-col text-right">
              <span className="text-xs font-semibold text-zinc-800 truncate max-w-[140px]">
                {user?.user_metadata?.full_name || 'Store Admin'}
              </span>
              <span className="text-[10px] text-zinc-400 font-mono truncate max-w-[140px]">
                {user?.email || 'admin@zelda.com'}
              </span>
            </div>

            <Link
              href="/profile"
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-zinc-900 text-white flex items-center justify-center text-xs font-semibold shrink-0 hover:bg-zinc-700 transition-colors"
              title="Account Profile"
            >
              <UserIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-zinc-300" />
            </Link>

            <button
              type="button"
              onClick={() => signOut({ redirectTo: '/login' })}
              className="p-1.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
              title="Sign Out of Admin"
              aria-label="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
