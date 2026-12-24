'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Boxes,
  Search,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Plus,
  Minus,
  Check,
  Package,
  ExternalLink,
} from 'lucide-react';
import { Product, Category } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { updateProduct } from '@/actions/admin-products';
import { getAdminLiveDataAction } from '@/actions/admin-overview';

interface InventoryAdminViewProps {
  initialProducts: Product[];
  categories: Category[];
}

function getStock(p: Product): number {
  return p.variants?.reduce((sum, v) => sum + (v.stock_quantity || 0), 0) ?? 0;
}

export function InventoryAdminView({
  initialProducts,
  categories,
}: InventoryAdminViewProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'low' | 'out' | 'in'>('all');
  const [stockInputs, setStockInputs] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    for (const p of initialProducts) {
      map[p.id] = getStock(p);
    }
    return map;
  });
  const [savingIds, setSavingIds] = useState<Record<string, boolean>>({});
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const live = await getAdminLiveDataAction();
      setProducts(live.products);
      const nextInputs: Record<string, number> = {};
      for (const p of live.products) {
        nextInputs[p.id] = getStock(p);
      }
      setStockInputs(nextInputs);
    } finally {
      setRefreshing(false);
    }
  };

  const handleSaveStock = async (product: Product) => {
    const nextStock = Math.max(0, Math.floor(stockInputs[product.id] ?? getStock(product)));
    setSavingIds((prev) => ({ ...prev, [product.id]: true }));
    try {
      const res = await updateProduct(product.id, { stock: nextStock });
      if (res.success) {
        const live = await getAdminLiveDataAction();
        setProducts(live.products);
        setSavedIds((prev) => ({ ...prev, [product.id]: true }));
        setTimeout(() => {
          setSavedIds((prev) => ({ ...prev, [product.id]: false }));
        }, 2000);
      }
    } finally {
      setSavingIds((prev) => ({ ...prev, [product.id]: false }));
    }
  };

  const departments = useMemo(() => categories.filter((c) => !c.parent_id), [categories]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const stock = getStock(p);
      if (stockFilter === 'low' && (stock <= 0 || stock > 15)) return false;
      if (stockFilter === 'out' && stock > 0) return false;
      if (stockFilter === 'in' && stock <= 15) return false;

      if (categoryFilter !== 'all') {
        const subIds = categories
          .filter((c) => c.parent_id === categoryFilter || c.id === categoryFilter)
          .map((c) => c.id);
        if (!p.category_id || !subIds.includes(p.category_id)) return false;
      }

      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          (p.category?.name || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [products, search, categoryFilter, stockFilter, categories]);

  const totalUnits = products.reduce((sum, p) => sum + getStock(p), 0);
  const lowCount = products.filter((p) => {
    const s = getStock(p);
    return s > 0 && s <= 15;
  }).length;
  const outCount = products.filter((p) => getStock(p) <= 0).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 flex items-center gap-2">
            <Boxes className="w-5 h-5 text-zinc-700" />
            <span>Inventory</span>
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            Monitor stock levels, identify low-stock items, and adjust quantities in real time.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing}
          className="px-3 py-2 text-xs font-medium bg-white hover:bg-zinc-50 border border-zinc-200 text-zinc-700 rounded-lg transition-colors inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>Sync Inventory</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-4 border border-zinc-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Total Units on Hand
            </p>
            <p className="text-2xl font-bold text-zinc-900 mt-1">{totalUnits}</p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
            <Package className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-zinc-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Low Stock (≤ 15)
            </p>
            <p className="text-2xl font-bold text-amber-600 mt-1">{lowCount}</p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
            <AlertTriangle className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-zinc-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Out of Stock
            </p>
            <p className="text-2xl font-bold text-red-600 mt-1">{outCount}</p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-red-50 text-red-600 flex items-center justify-center">
            <XCircle className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Controls & Table */}
      <div className="bg-white rounded-xl border border-zinc-200/80 shadow-xs p-4 space-y-4">
        <div className="flex flex-col md:flex-row gap-3 justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search products, brands, categories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-xs pl-8 pr-3 py-2 rounded-lg border border-zinc-300 bg-zinc-50/50 focus:outline-none focus:border-zinc-900"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="text-xs px-3 py-2 rounded-lg border border-zinc-300 bg-white font-medium"
            >
              <option value="all">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>

            <select
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value as 'all' | 'low' | 'out' | 'in')}
              className="text-xs px-3 py-2 rounded-lg border border-zinc-300 bg-white font-medium"
            >
              <option value="all">All Stock Levels</option>
              <option value="in">Healthy (&gt; 15)</option>
              <option value="low">Low Stock (1–15)</option>
              <option value="out">Out of Stock (0)</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto border-t border-zinc-100 pt-2">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-200 text-zinc-500 uppercase tracking-wider font-semibold">
                <th className="py-3 pl-2">Product</th>
                <th className="py-3">Category</th>
                <th className="py-3">Price</th>
                <th className="py-3">Status</th>
                <th className="py-3">Adjust Stock</th>
                <th className="py-3 text-right pr-2">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filteredProducts.map((product) => {
                const currentStock = getStock(product);
                const inputVal = stockInputs[product.id] ?? currentStock;
                const isDirty = inputVal !== currentStock;
                const isSaving = savingIds[product.id];
                const isSaved = savedIds[product.id];

                return (
                  <tr key={product.id} className="hover:bg-zinc-50/60 transition-colors">
                    <td className="py-3 pl-2">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-md overflow-hidden border border-zinc-200 bg-zinc-100 shrink-0 relative">
                          {product.images[0] && (
                            <Image
                              src={product.images[0]}
                              alt={product.title}
                              fill
                              sizes="36px"
                              className="object-cover"
                            />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-zinc-900 truncate max-w-[240px]">
                            {product.title}
                          </p>
                          <p className="text-[11px] text-zinc-400">{product.brand}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 text-zinc-600">{product.category?.name || 'General'}</td>
                    <td className="py-3 font-semibold text-zinc-900">
                      {formatCurrency(product.price)}
                    </td>
                    <td className="py-3">
                      {currentStock <= 0 ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-50 text-red-700 border border-red-200">
                          Out of stock
                        </span>
                      ) : currentStock <= 15 ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                          Low ({currentStock})
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3" /> In stock ({currentStock})
                        </span>
                      )}
                    </td>
                    <td className="py-3">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            setStockInputs((prev) => ({
                              ...prev,
                              [product.id]: Math.max(0, (prev[product.id] ?? currentStock) - 1),
                            }))
                          }
                          className="p-1.5 rounded-md border border-zinc-200 hover:bg-zinc-100 cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <input
                          type="number"
                          min={0}
                          value={inputVal}
                          onChange={(e) =>
                            setStockInputs((prev) => ({
                              ...prev,
                              [product.id]: Math.max(0, Number(e.target.value) || 0),
                            }))
                          }
                          className="w-16 text-center text-xs py-1 rounded-md border border-zinc-300 font-mono"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setStockInputs((prev) => ({
                              ...prev,
                              [product.id]: (prev[product.id] ?? currentStock) + 1,
                            }))
                          }
                          className="p-1.5 rounded-md border border-zinc-200 hover:bg-zinc-100 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                    <td className="py-3 text-right pr-2">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          disabled={!isDirty || isSaving}
                          onClick={() => handleSaveStock(product)}
                          className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors inline-flex items-center gap-1 ${
                            isSaved
                              ? 'bg-emerald-600 text-white'
                              : isDirty
                              ? 'bg-zinc-900 hover:bg-zinc-800 text-white cursor-pointer'
                              : 'bg-zinc-100 text-zinc-400 cursor-not-allowed'
                          }`}
                        >
                          {isSaved ? (
                            <>
                              <Check className="w-3 h-3" />
                              <span>Saved</span>
                            </>
                          ) : isSaving ? (
                            <span>Saving...</span>
                          ) : (
                            <span>Save</span>
                          )}
                        </button>
                        <Link
                          href={
                            product.category?.slug
                              ? `/categories/${product.category.slug}`
                              : `/search?q=${encodeURIComponent(product.title)}`
                          }
                          target="_blank"
                          className="p-1.5 text-zinc-400 hover:text-zinc-900 rounded-md hover:bg-zinc-100"
                          title="View department on storefront"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
