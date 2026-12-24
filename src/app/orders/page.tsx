'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  ArrowRight,
  Clock,
  CheckCircle2,
  Package,
  ShoppingBag,
  Truck,
  XCircle,
  Loader2,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { getMyOrdersAction } from '@/actions/auth';
import type { AdminOrder } from '@/lib/services/orders';
import { formatCurrency } from '@/lib/utils';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

export default function OrdersPage() {
  const { user, isAdmin, loading } = useAuth();
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [fetchedForUser, setFetchedForUser] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (loading || !user) return;

    getMyOrdersAction()
      .then((res) => {
        if (active) {
          setOrders(res);
          setFetchedForUser(user.id);
        }
      })
      .catch(() => {
        if (active) {
          setOrders([]);
          setFetchedForUser(user.id);
        }
      });

    return () => {
      active = false;
    };
  }, [user, loading]);

  const isLoadingOrders = Boolean(user && fetchedForUser !== user.id);

  const getStatusBadge = (status: AdminOrder['status']) => {
    switch (status) {
      case 'delivered':
        return {
          label: 'Delivered',
          classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          icon: CheckCircle2,
        };
      case 'shipped':
        return {
          label: 'Shipped',
          classes: 'bg-blue-50 text-blue-700 border-blue-200',
          icon: Truck,
        };
      case 'confirmed':
      case 'processing':
        return {
          label: status === 'confirmed' ? 'Confirmed' : 'Processing',
          classes: 'bg-indigo-50 text-indigo-700 border-indigo-200',
          icon: Package,
        };
      case 'cancelled':
        return {
          label: 'Cancelled',
          classes: 'bg-red-50 text-red-700 border-red-200',
          icon: XCircle,
        };
      default:
        return {
          label: 'Pending Verification',
          classes: 'bg-amber-50 text-amber-700 border-amber-200',
          icon: Clock,
        };
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header variant="account" />

      <div className="flex-1 w-full bg-white px-4 sm:px-6 pt-6 sm:pt-10 pb-20">
        <div className="max-w-[1160px] mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-16">
            {/* LEFT SIDEBAR */}
            <aside className="md:col-span-3 flex flex-col justify-between min-h-[240px] sm:min-h-[420px]">
              <div>
                <nav className="flex flex-col gap-2.5">
                  <Link
                    href="/orders"
                    className="text-left text-base sm:text-[17px] font-sans font-bold text-black transition-colors"
                  >
                    Orders
                  </Link>
                  <Link
                    href="/profile"
                    className="text-left text-base sm:text-[17px] font-sans font-normal text-zinc-500 hover:text-black transition-colors"
                  >
                    Profile
                  </Link>
                </nav>

                {isAdmin && (
                  <div className="mt-8 pt-6 border-t border-zinc-100">
                    <Link
                      href="/admin"
                      className="w-full flex items-center justify-between px-3.5 py-2.5 bg-zinc-950 hover:bg-zinc-800 text-white rounded-lg text-xs font-medium transition-colors shadow-xs group"
                    >
                      <span className="flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-emerald-400" />
                        <span>Admin Portal</span>
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-zinc-400 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  </div>
                )}
              </div>

              <div className="pt-12 sm:pt-24">
                <Link
                  href="/"
                  className="text-xs text-zinc-400 hover:text-black transition-colors underline-offset-4 hover:underline"
                >
                  Back to storefront
                </Link>
              </div>
            </aside>

            {/* MAIN CONTENT */}
            <main className="md:col-span-9">
              <div className="max-w-[760px] space-y-6">
                <div>
                  <h1 className="text-xl font-bold text-zinc-900">Your Orders</h1>
                  <p className="text-xs text-zinc-500 mt-1">
                    Track purchases and studio reservations linked to your account.
                  </p>
                </div>

                {loading || isLoadingOrders ? (
                  <div className="bg-zinc-50 border border-zinc-200/80 rounded-2xl p-12 text-center flex flex-col items-center gap-3 text-zinc-500">
                    <Loader2 className="w-6 h-6 animate-spin" />
                    <span className="text-xs">Loading orders...</span>
                  </div>
                ) : !user ? (
                  <div className="bg-zinc-50 border border-zinc-200/80 rounded-2xl p-10 text-center space-y-4">
                    <ShoppingBag className="w-10 h-10 text-zinc-300 mx-auto" />
                    <div>
                      <h2 className="text-sm font-semibold text-zinc-900">
                        Sign in to view your orders
                      </h2>
                      <p className="text-xs text-zinc-500 mt-1">
                        Access your order history, shipping status, and account details.
                      </p>
                    </div>
                    <Link
                      href="/login?redirectTo=/orders"
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-zinc-950 text-white text-xs font-medium rounded-lg hover:bg-zinc-800 transition-colors"
                    >
                      <span>Sign In</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ) : orders.length === 0 ? (
                  <div className="bg-zinc-50 border border-zinc-200/80 rounded-2xl p-10 text-center space-y-4">
                    <Package className="w-10 h-10 text-zinc-300 mx-auto" />
                    <div>
                      <h2 className="text-sm font-semibold text-zinc-900">No orders yet</h2>
                      <p className="text-xs text-zinc-500 mt-1">
                        Orders placed with <strong>{user.email}</strong> will appear here.
                      </p>
                    </div>
                    <Link
                      href="/"
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-theme-primary text-white text-xs font-medium rounded-lg hover:bg-theme-primary-hover transition-colors"
                    >
                      <span>Explore Collection</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => {
                      const badge = getStatusBadge(order.status);
                      const BadgeIcon = badge.icon;
                      return (
                        <div
                          key={order.id}
                          className="bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2.5 flex-wrap">
                              <span className="font-mono text-sm font-bold text-zinc-900">
                                {order.order_number}
                              </span>
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${badge.classes}`}
                              >
                                <BadgeIcon className="w-3 h-3" />
                                {badge.label}
                              </span>
                            </div>
                            <p className="text-xs text-zinc-500">
                              Placed on{' '}
                              {new Date(order.created_at).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })}{' '}
                              · {order.items_count} {order.items_count === 1 ? 'item' : 'items'} ·{' '}
                              <span className="uppercase">{order.payment_method.replace('_', ' ')}</span>
                            </p>
                            {order.shipping_address && (
                              <p className="text-[11px] text-zinc-400">
                                Deliver to: {order.shipping_address.streetAddress},{' '}
                                {order.shipping_address.city}, {order.shipping_address.state}{' '}
                                {order.shipping_address.postalCode}
                              </p>
                            )}
                          </div>

                          <div className="text-left sm:text-right shrink-0">
                            <div className="text-base font-bold text-zinc-900">
                              {formatCurrency(order.total)}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </main>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
