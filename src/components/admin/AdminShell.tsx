'use client';

import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Lock } from 'lucide-react';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { useAuth } from '@/hooks/useAuth';

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { isAdmin, loading, permissions, staffMember } = useAuth();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [prevPath, setPrevPath] = useState(pathname);

  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setMobileSidebarOpen(false);
  }

  useEffect(() => {
    if (!loading && !isAdmin) {
      router.replace('/login?redirectTo=/admin');
      router.refresh();
    }
  }, [loading, isAdmin, router]);

  if (!loading && !isAdmin) {
    return null;
  }

  // Enforce Granular RBAC Permissions for sub-routes (matching Diyaara)
  let isRouteForbidden = false;
  let forbiddenModuleName = '';

  if (!loading) {
    if (pathname.startsWith('/admin/analytics') && !permissions.can_view_analytics) {
      isRouteForbidden = true;
      forbiddenModuleName = 'Sales Analytics & Reports';
    } else if (pathname.startsWith('/admin/inventory') && !permissions.can_manage_inventory) {
      isRouteForbidden = true;
      forbiddenModuleName = 'Inventory & Stock Allocation';
    } else if (
      (pathname.startsWith('/admin/products') || pathname.startsWith('/admin/collections')) &&
      !permissions.can_manage_products
    ) {
      isRouteForbidden = true;
      forbiddenModuleName = 'Product Catalog & Pricing';
    } else if (pathname.startsWith('/admin/orders') && !permissions.can_manage_orders) {
      isRouteForbidden = true;
      forbiddenModuleName = 'Order Fulfillment';
    } else if (pathname.startsWith('/admin/customers') && !permissions.can_manage_customers) {
      isRouteForbidden = true;
      forbiddenModuleName = 'Customer Profiles';
    } else if (pathname.startsWith('/admin/content') && !permissions.can_manage_content) {
      isRouteForbidden = true;
      forbiddenModuleName = 'Storefront Content Manager';
    } else if (pathname.startsWith('/admin/settings') && !permissions.can_manage_settings) {
      isRouteForbidden = true;
      forbiddenModuleName = 'Shipping & Store Settings';
    } else if (pathname.startsWith('/admin/staff') && !permissions.can_manage_staff) {
      isRouteForbidden = true;
      forbiddenModuleName = 'Admin Access & Staff Roles';
    }
  }

  return (
    <div className="min-h-screen flex bg-[#f1f2f4] text-zinc-900 font-sans antialiased w-full max-w-full overflow-x-clip">
      <AdminSidebar
        mobileOpen={mobileSidebarOpen}
        onClose={() => setMobileSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 min-h-screen relative w-full max-w-full overflow-x-clip">
        <AdminHeader onOpenMobileSidebar={() => setMobileSidebarOpen(true)} />
        <main className="flex-1 p-3.5 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          {isRouteForbidden ? (
            <div className="bg-white rounded-2xl border border-zinc-200/80 p-6 sm:p-12 text-center max-w-lg mx-auto my-8 sm:my-12 shadow-sm space-y-4">
              <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto border border-amber-200">
                <Lock className="w-6 h-6" />
              </div>

              <div>
                <h2 className="text-base font-bold text-zinc-900">
                  Permission Required: {forbiddenModuleName}
                </h2>
                <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                  Your current role (<strong>{staffMember?.role_title || 'Staff'}</strong>) does
                  not have permission to access the <strong>{forbiddenModuleName}</strong> module.
                </p>
                <p className="text-[11px] text-zinc-400 mt-1">
                  Contact an administrator with Super Admin privileges to update your account
                  permissions.
                </p>
              </div>

              <div className="pt-2">
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-medium rounded-lg transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Return to Admin Dashboard</span>
                </Link>
              </div>
            </div>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
