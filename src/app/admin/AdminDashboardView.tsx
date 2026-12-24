'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  DollarSign,
  ShoppingBag,
  Package,
  TrendingUp,
  ArrowUpRight,
  AlertTriangle,
  Clock,
  RefreshCw,
  Plus,
} from 'lucide-react';
import { Product, Category } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { AdminOrder } from '@/lib/services/orders';
import { StoreSettings } from '@/types/settings';
import { getAdminLiveDataAction } from '@/actions/admin-overview';

interface AdminDashboardViewProps {
  initialProducts: Product[];
  categories: Category[];
  initialOrders: AdminOrder[];
  initialSettings: StoreSettings;
}

function getProductStock(product: Product): number {
  return product.variants?.reduce((sum, v) => sum + (v.stock_quantity || 0), 0) ?? 0;
}

export function AdminDashboardView({
  initialProducts,
  initialOrders,
}: AdminDashboardViewProps) {
  const [orders, setOrders] = useState<AdminOrder[]>(initialOrders);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const live = await getAdminLiveDataAction();
      setProducts(live.products);
      setOrders(live.orders);
    } catch (err) {
      console.error('Error refreshing overview data:', err);
    } finally {
      setRefreshing(false);
    }
  };

  const validOrders = orders.filter((o) => o.status !== 'cancelled');
  const totalSales = validOrders.reduce((sum, o) => sum + Number(o.total || 0), 0);
  const totalOrdersCount = orders.length;
  const pendingOrdersCount = orders.filter((o) => o.status === 'pending_verification').length;
  const totalProducts = products.length;
  const lowStockCount = products.filter((p) => getProductStock(p) <= 15).length;
  const outOfStockCount = products.filter((p) => getProductStock(p) <= 0).length;

  const recentOrders = orders.slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Store Operations & Performance Header (Diyaara Style) */}
      <div className="bg-white rounded-xl p-4 sm:p-5 border border-zinc-200/80 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm sm:text-base font-bold text-zinc-900 tracking-tight">
                Store Operations &amp; Performance
              </h2>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live Sync
              </span>
            </div>
            <p className="text-xs text-zinc-500 mt-0.5">
              Live orders, customer records, inventory allocation, and salon boutique activity.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex-1 sm:flex-none px-3 py-2 text-xs font-medium bg-zinc-100 hover:bg-zinc-200 text-zinc-800 rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            title="Refresh Live Data"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Sync Live</span>
          </button>
          <Link
            href="/"
            target="_blank"
            className="flex-1 sm:flex-none px-3 py-2 text-xs font-medium bg-white hover:bg-zinc-50 border border-zinc-200 text-zinc-700 rounded-lg transition-colors flex items-center justify-center gap-1"
          >
            <span>Live Store</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/admin/products"
            className="w-full sm:w-auto px-3.5 py-2 text-xs font-medium bg-emerald-600 text-white hover:bg-emerald-700 rounded-lg transition-colors flex items-center justify-center gap-1 shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Manage Products</span>
          </Link>
        </div>
      </div>

      {/* Dynamic Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-5 border border-zinc-200/80 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-zinc-500 mb-3">
            <span className="text-xs font-medium uppercase tracking-wider">Total Sales</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-zinc-900">{formatCurrency(totalSales)}</div>
          <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-medium mt-2">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Aggregated across active orders</span>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-zinc-200/80 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-zinc-500 mb-3">
            <span className="text-xs font-medium uppercase tracking-wider">Total Orders</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-zinc-900">{totalOrdersCount}</div>
          <div className="flex items-center gap-1.5 text-xs text-blue-600 font-medium mt-2">
            <Clock className="w-3.5 h-3.5" />
            <span>{pendingOrdersCount} pending verification</span>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-zinc-200/80 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-zinc-500 mb-3">
            <span className="text-xs font-medium uppercase tracking-wider">Catalog Products</span>
            <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-zinc-900">{totalProducts}</div>
          <div className="flex items-center gap-1.5 text-xs text-zinc-500 font-medium mt-2">
            <span>Live in store catalog</span>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-zinc-200/80 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-zinc-500 mb-3">
            <span className="text-xs font-medium uppercase tracking-wider">Inventory Alerts</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-zinc-900">{lowStockCount}</div>
          <div className="flex items-center gap-1.5 text-xs text-amber-600 font-medium mt-2">
            <span>
              {outOfStockCount > 0
                ? `${outOfStockCount} out of stock`
                : `${lowStockCount} items at or below 15 units`}
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Recent Orders & Catalog Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Orders Table (8 cols) */}
        <div className="lg:col-span-8 bg-white rounded-xl border border-zinc-200/80 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-zinc-200/80 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-zinc-900">Recent Orders</h3>
              <p className="text-xs text-zinc-500">Live order queue from storefront checkouts</p>
            </div>
            <Link
              href="/admin/orders"
              className="text-xs font-medium text-emerald-600 hover:text-emerald-700 flex items-center gap-1 shrink-0"
            >
              <span>View all orders ({totalOrdersCount})</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[580px] text-left text-xs">
              <thead className="bg-zinc-50/75 border-b border-zinc-200/80 text-zinc-500 uppercase tracking-wider font-semibold">
                <tr>
                  <th className="px-5 py-3">Order</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Payment</th>
                  <th className="px-5 py-3">Total</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200/60">
                {recentOrders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-zinc-400">
                      No orders placed yet.
                    </td>
                  </tr>
                ) : (
                  recentOrders.map((order) => {
                    const formattedDate = new Date(order.created_at).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    });

                    return (
                      <tr key={order.id} className="hover:bg-zinc-50/60 transition-colors">
                        <td className="px-5 py-3.5 font-mono font-medium text-zinc-900">
                          <Link href="/admin/orders" className="hover:underline">
                            {order.order_number}
                          </Link>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="font-medium text-zinc-900">{order.customer_name}</div>
                          <div className="text-[11px] text-zinc-400 font-mono truncate max-w-[160px]">
                            {order.email}
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="uppercase text-[10px] font-semibold bg-zinc-100 text-zinc-700 px-2 py-0.5 rounded">
                            {order.payment_method.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 font-semibold text-zinc-900">
                          {formatCurrency(order.total)}
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${
                              order.status === 'delivered'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : order.status === 'shipped' || order.status === 'confirmed'
                                ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                : order.status === 'cancelled'
                                ? 'bg-red-50 text-red-700 border border-red-200'
                                : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}
                          >
                            {order.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right text-zinc-400 text-[11px]">
                          {formattedDate}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Inventory Highlights (4 cols) */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-zinc-200/80 shadow-xs p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-zinc-900">Catalog Inventory</h3>
              <Link
                href="/admin/inventory"
                className="text-xs font-medium text-emerald-600 hover:text-emerald-700"
              >
                Manage
              </Link>
            </div>

            <div className="space-y-3.5">
              {products.slice(0, 5).map((product) => {
                const stock = getProductStock(product);
                return (
                  <div
                    key={product.id}
                    className="flex items-center justify-between text-xs pb-3 border-b border-zinc-100 last:border-none"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="font-medium text-zinc-900 truncate">{product.title}</p>
                      <p className="text-[11px] text-zinc-400 truncate">
                        {product.category?.name || product.brand}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span
                        className={`font-mono font-medium ${
                          stock <= 10 ? 'text-amber-600' : 'text-zinc-700'
                        }`}
                      >
                        {stock} in stock
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-100 mt-4">
            <Link
              href="/admin/products"
              className="w-full py-2.5 px-4 bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <span>+ Manage Catalog &amp; Add Product</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
