'use client';

import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  DollarSign,
  ShoppingBag,
  Users,
  CreditCard,
  Truck,
  Package,
  BarChart3,
} from 'lucide-react';
import { AdminOrder } from '@/lib/services/orders';
import { Product, Category } from '@/types';
import { formatCurrency } from '@/lib/utils';

interface AnalyticsAdminViewProps {
  initialOrders: AdminOrder[];
  initialProducts: Product[];
  categories: Category[];
}

export function AnalyticsAdminView({
  initialOrders,
  initialProducts,
  categories,
}: AnalyticsAdminViewProps) {
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d' | 'all'>('30d');

  const filteredOrders = useMemo(() => {
    if (dateRange === 'all') return initialOrders;
    const now = new Date();
    const days = dateRange === '7d' ? 7 : dateRange === '30d' ? 30 : 90;
    const cutoff = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
    return initialOrders.filter((o) => new Date(o.created_at) >= cutoff);
  }, [initialOrders, dateRange]);

  const metrics = useMemo(() => {
    const validOrders = filteredOrders.filter((o) => o.status !== 'cancelled');
    const totalSales = validOrders.reduce((sum, o) => sum + Number(o.total || 0), 0);
    const avgOrderValue = validOrders.length > 0 ? totalSales / validOrders.length : 0;
    const uniqueCustomers = new Set(
      validOrders.map((o) => o.email.toLowerCase())
    ).size;

    const codCount = validOrders.filter((o) => o.payment_method === 'cod').length;
    const bankCount = validOrders.filter((o) => o.payment_method === 'manual_bank').length;
    const stripeCount = validOrders.filter((o) => o.payment_method === 'stripe').length;

    const statusCounts: Record<string, number> = {
      pending_verification: 0,
      confirmed: 0,
      processing: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
    };
    for (const o of filteredOrders) {
      statusCounts[o.status] = (statusCounts[o.status] || 0) + 1;
    }

    return {
      totalSales,
      totalOrders: filteredOrders.length,
      validOrdersCount: validOrders.length,
      avgOrderValue,
      uniqueCustomers,
      codCount,
      bankCount,
      stripeCount,
      statusCounts,
    };
  }, [filteredOrders]);

  const departments = useMemo(() => {
    const topDepts = categories.filter((c) => !c.parent_id);
    return topDepts.map((dept) => {
      const subIds = new Set([
        dept.id,
        ...categories.filter((c) => c.parent_id === dept.id).map((c) => c.id),
      ]);
      const items = initialProducts.filter(
        (p) => p.category_id && subIds.has(p.category_id)
      );
      return {
        name: dept.name,
        count: items.length,
      };
    });
  }, [categories, initialProducts]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-zinc-700" />
            <span>Analytics</span>
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            Sales performance, order conversion, payment mix, and catalog distribution.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 bg-white border border-zinc-200 rounded-lg p-1 self-start sm:self-auto">
          {(['7d', '30d', '90d', 'all'] as const).map((range) => (
            <button
              key={range}
              type="button"
              onClick={() => setDateRange(range)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                dateRange === range
                  ? 'bg-zinc-900 text-white'
                  : 'text-zinc-600 hover:bg-zinc-100'
              }`}
            >
              {range === 'all' ? 'All Time' : range.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-5 border border-zinc-200/80 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Net Sales</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-zinc-900">
            {formatCurrency(metrics.totalSales)}
          </div>
          <p className="text-[11px] text-emerald-600 mt-1 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> {metrics.validOrdersCount} active orders
          </p>
        </div>

        <div className="bg-white rounded-xl p-5 border border-zinc-200/80 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Avg Order Value</span>
            <ShoppingBag className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-zinc-900">
            {formatCurrency(metrics.avgOrderValue)}
          </div>
          <p className="text-[11px] text-zinc-500 mt-1">Across {metrics.totalOrders} orders</p>
        </div>

        <div className="bg-white rounded-xl p-5 border border-zinc-200/80 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Unique Customers</span>
            <Users className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-bold text-zinc-900">{metrics.uniqueCustomers}</div>
          <p className="text-[11px] text-zinc-500 mt-1">Active buyers in selected period</p>
        </div>

        <div className="bg-white rounded-xl p-5 border border-zinc-200/80 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Catalog SKUs</span>
            <Package className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold text-zinc-900">{initialProducts.length}</div>
          <p className="text-[11px] text-zinc-500 mt-1">Across {departments.length} departments</p>
        </div>
      </div>

      {/* Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-zinc-200/80 shadow-xs p-5 space-y-4">
          <h2 className="text-sm font-semibold text-zinc-900">Payment Methods</h2>
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3 rounded-lg bg-zinc-50 border border-zinc-100">
              <span className="flex items-center gap-2 font-medium text-zinc-700">
                <Truck className="w-4 h-4 text-amber-600" /> Cash on Delivery (COD)
              </span>
              <span className="font-mono font-bold text-zinc-900">{metrics.codCount}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-zinc-50 border border-zinc-100">
              <span className="flex items-center gap-2 font-medium text-zinc-700">
                <CreditCard className="w-4 h-4 text-blue-600" /> Bank Transfer
              </span>
              <span className="font-mono font-bold text-zinc-900">{metrics.bankCount}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-zinc-50 border border-zinc-100">
              <span className="flex items-center gap-2 font-medium text-zinc-700">
                <CreditCard className="w-4 h-4 text-emerald-600" /> Card / Stripe
              </span>
              <span className="font-mono font-bold text-zinc-900">{metrics.stripeCount}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-zinc-200/80 shadow-xs p-5 space-y-4">
          <h2 className="text-sm font-semibold text-zinc-900">Catalog by Department</h2>
          <div className="space-y-2.5 text-xs">
            {departments.map((dept) => {
              const pct =
                initialProducts.length > 0
                  ? Math.round((dept.count / initialProducts.length) * 100)
                  : 0;
              return (
                <div key={dept.name} className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-zinc-700">{dept.name}</span>
                    <span className="font-mono text-zinc-500">
                      {dept.count} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-zinc-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-theme-primary rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
