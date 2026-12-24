'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  Inbox,
  Tag,
  Users,
  FileText,
  BarChart3,
  Search,
  ChevronDown,
  ShieldCheck,
  ExternalLink,
  Truck,
  X,
} from 'lucide-react';
import { getAdminSidebarCountsAction } from '@/actions/admin-overview';
import { useAuth } from '@/hooks/useAuth';

interface AdminSidebarProps {
  mobileOpen?: boolean;
  onClose?: () => void;
}

export function AdminSidebar({ mobileOpen = false, onClose }: AdminSidebarProps = {}) {
  const pathname = usePathname();
  const { staffMember, permissions } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [pendingOrdersCount, setPendingOrdersCount] = useState<number | null>(null);
  const [productsCount, setProductsCount] = useState<number | null>(null);
  const [isProductsOpen, setIsProductsOpen] = useState(true);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileOpen && onClose) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, onClose]);

  useEffect(() => {
    let mounted = true;

    getAdminSidebarCountsAction()
      .then((counts) => {
        if (!mounted) return;
        setPendingOrdersCount(counts.pendingOrdersCount);
        setProductsCount(counts.productsCount);
      })
      .catch(() => {
        // Ignore transient errors
      });

    return () => {
      mounted = false;
    };
  }, [pathname]);

  const isProductsActive =
    pathname.startsWith('/admin/products') ||
    pathname.startsWith('/admin/inventory') ||
    pathname.startsWith('/admin/collections');

  const allNavItems = [
    { name: 'Home', href: '/admin', icon: Home, visible: true },
    {
      name: 'Orders',
      href: '/admin/orders',
      icon: Inbox,
      visible: permissions.can_manage_orders,
      badge:
        pendingOrdersCount !== null && pendingOrdersCount > 0
          ? String(pendingOrdersCount)
          : undefined,
      badgeColor: 'bg-amber-500/20 text-amber-300 border border-amber-500/30',
    },
    {
      name: 'Products',
      href: '/admin/products',
      icon: Tag,
      active: isProductsActive,
      visible: permissions.can_manage_products || permissions.can_manage_inventory,
      badge: productsCount !== null ? String(productsCount) : undefined,
      subItems: [
        ...(permissions.can_manage_products
          ? [{ name: 'All Products', href: '/admin/products' }]
          : []),
        ...(permissions.can_manage_inventory
          ? [{ name: 'Inventory', href: '/admin/inventory' }]
          : []),
        ...(permissions.can_manage_products
          ? [{ name: 'Collections', href: '/admin/collections' }]
          : []),
      ],
    },
    {
      name: 'Customers',
      href: '/admin/customers',
      icon: Users,
      visible: permissions.can_manage_customers,
    },
    {
      name: 'Content',
      href: '/admin/content',
      icon: FileText,
      visible: permissions.can_manage_content,
    },
    {
      name: 'Analytics',
      href: '/admin/analytics',
      icon: BarChart3,
      visible: permissions.can_view_analytics,
    },
    {
      name: 'Admin Access',
      href: '/admin/staff',
      icon: ShieldCheck,
      visible: permissions.can_manage_staff,
    },
    {
      name: 'Shipping & Settings',
      href: '/admin/settings',
      icon: Truck,
      visible: permissions.can_manage_settings,
    },
  ];

  const visibleNav = allNavItems.filter((item) => item.visible);

  const filteredNav = searchQuery.trim()
    ? visibleNav.filter((item) =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : visibleNav;

  const renderSidebarContent = (isMobile = false) => (
    <>
      {/* Store Header Switcher */}
      <div className="p-3.5 border-b border-[#262626] flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-md bg-brand-red-500 text-white flex items-center justify-center font-bold text-xs shadow-xs shrink-0">
            Z
          </div>
          <div className="min-w-0">
            <div className="font-semibold text-white tracking-tight text-xs flex items-center gap-1.5">
              <span className="truncate">ZAKIA SALON</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
            </div>
            <p className="text-[10px] text-zinc-400 font-mono truncate">
              {staffMember?.role_title || 'Super Admin'}
            </p>
          </div>
        </div>

        {isMobile ? (
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          <ChevronDown className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
        )}
      </div>

      {/* Search Input */}
      <div className="px-3 pt-3 pb-2">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-2" />
          <input
            type="text"
            placeholder="Search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="dark-input w-full bg-[#262626] text-xs text-white placeholder-zinc-400 pl-8 pr-12 py-1.5 rounded-lg border border-transparent focus:outline-none focus:border-zinc-500 transition-colors"
          />
          <kbd className="absolute right-2 top-1.5 text-[10px] text-zinc-400 bg-[#333333] px-1.5 py-0.5 rounded border border-[#404040]">
            Ctrl K
          </kbd>
        </div>
      </div>

      {/* Main Navigation Links */}
      <nav className="flex-1 px-2 py-2 space-y-0.5 overflow-y-auto">
        {filteredNav.map((item) => {
          if (item.name === 'Products') {
            return (
              <div key="Products" className="space-y-0.5">
                <div
                  className={`flex items-center justify-between rounded-lg transition-colors ${
                    isProductsActive
                      ? 'bg-white/10 text-white font-semibold'
                      : 'text-zinc-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Link
                    href={item.subItems?.[0]?.href || '/admin/products'}
                    onClick={() => {
                      setIsProductsOpen(true);
                      if (isMobile && onClose) onClose();
                    }}
                    className="flex-1 flex items-center gap-2.5 px-2.5 py-2 min-w-0"
                  >
                    <Tag className="w-4 h-4 text-zinc-300 shrink-0" />
                    <span className="truncate">Products</span>
                  </Link>

                  <div className="flex items-center gap-1 pr-1.5">
                    {productsCount !== null && (
                      <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono font-semibold bg-white/10 text-zinc-300">
                        {productsCount}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setIsProductsOpen(!isProductsOpen);
                      }}
                      className="p-1 text-zinc-400 hover:text-white rounded hover:bg-white/10 transition-colors cursor-pointer"
                      title={isProductsOpen ? 'Collapse menu' : 'Expand menu'}
                      aria-label="Toggle Products Menu"
                    >
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          isProductsOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {isProductsOpen && item.subItems && item.subItems.length > 0 && (
                  <div className="pl-7 pr-2 py-0.5 space-y-0.5">
                    {item.subItems.map((sub) => {
                      const isSubActive =
                        sub.href === '/admin/inventory'
                          ? pathname.startsWith('/admin/inventory')
                          : sub.href === '/admin/products'
                          ? pathname === '/admin/products'
                          : pathname === sub.href;

                      return (
                        <Link
                          key={sub.name}
                          href={sub.href}
                          onClick={() => {
                            setIsProductsOpen(true);
                            if (isMobile && onClose) onClose();
                          }}
                          className={`block px-2.5 py-1.5 rounded-md text-[11px] transition-colors ${
                            isSubActive
                              ? 'text-white bg-white/15 font-semibold'
                              : 'text-zinc-400 hover:text-white hover:bg-white/5'
                          }`}
                        >
                          {sub.name}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }

          const isActive = item.active || pathname === item.href;

          return (
            <div key={item.name} className="space-y-0.5">
              <Link
                href={item.href}
                onClick={() => {
                  if (isMobile && onClose) onClose();
                }}
                className={`flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-white/10 text-white font-semibold'
                    : 'text-zinc-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <item.icon className="w-4 h-4 text-zinc-300 shrink-0" />
                  <span className="truncate">{item.name}</span>
                </div>

                {item.badge && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono font-semibold ${
                      item.badgeColor || 'bg-white/10 text-zinc-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            </div>
          );
        })}
      </nav>

      {/* Footer Navigation */}
      <div className="p-3 border-t border-[#262626] space-y-1.5">
        <Link
          href="/"
          target="_blank"
          onClick={() => {
            if (isMobile && onClose) onClose();
          }}
          className="flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs text-zinc-300 hover:text-white hover:bg-white/5 transition-colors"
        >
          <span className="flex items-center gap-2">
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Storefront</span>
          </span>
          <span className="text-[10px] text-emerald-400 font-mono">Live</span>
        </Link>

        {permissions.can_manage_settings && (
          <Link
            href="/admin/settings"
            onClick={() => {
              if (isMobile && onClose) onClose();
            }}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-zinc-300 hover:text-white hover:bg-white/5 transition-colors"
          >
            <Truck className="w-3.5 h-3.5 text-zinc-400" />
            <span>Store Settings</span>
          </Link>
        )}
      </div>
    </>
  );

  return (
    <>
      <aside className="hidden lg:flex w-60 bg-[#1a1a1a] text-[#cccccc] flex-col shrink-0 min-h-screen border-r border-[#262626] text-xs font-sans select-none sticky top-0 h-screen overflow-y-auto">
        {renderSidebarContent(false)}
      </aside>

      <div
        className={`fixed inset-0 z-50 lg:hidden transition-all duration-300 ${
          mobileOpen ? 'visible pointer-events-auto' : 'invisible pointer-events-none'
        }`}
        aria-hidden={!mobileOpen}
      >
        <div
          className={`fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity duration-300 ${
            mobileOpen ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={onClose}
        />

        <aside
          className={`fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-[#1a1a1a] text-[#cccccc] flex flex-col z-50 shadow-2xl transition-transform duration-300 ease-out text-xs font-sans select-none ${
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {renderSidebarContent(true)}
        </aside>
      </div>
    </>
  );
}
