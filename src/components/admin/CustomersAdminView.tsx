'use client';

import React, { useState, useMemo } from 'react';
import { Users, Search, Download, Mail, Phone, MapPin, ShoppingBag } from 'lucide-react';
import { AdminOrder } from '@/lib/services/orders';
import { formatCurrency } from '@/lib/utils';

interface CustomersAdminViewProps {
  initialOrders: AdminOrder[];
}

interface CustomerSummary {
  email: string;
  name: string;
  phone: string;
  location: string;
  ordersCount: number;
  totalSpent: number;
  lastOrderDate: string;
}

export function CustomersAdminView({ initialOrders }: CustomersAdminViewProps) {
  const [search, setSearch] = useState('');

  const customers = useMemo<CustomerSummary[]>(() => {
    const map = new Map<string, CustomerSummary>();

    for (const o of initialOrders) {
      const key = (o.email || o.customer_name || o.id).toLowerCase();
      const existing = map.get(key);
      const location = o.shipping_address
        ? `${o.shipping_address.city}, ${o.shipping_address.state}`
        : '—';

      if (existing) {
        existing.ordersCount += 1;
        if (o.status !== 'cancelled') {
          existing.totalSpent += Number(o.total || 0);
        }
        if (new Date(o.created_at) > new Date(existing.lastOrderDate)) {
          existing.lastOrderDate = o.created_at;
        }
      } else {
        map.set(key, {
          email: o.email,
          name: o.customer_name,
          phone: o.phone || '—',
          location,
          ordersCount: 1,
          totalSpent: o.status !== 'cancelled' ? Number(o.total || 0) : 0,
          lastOrderDate: o.created_at,
        });
      }
    }

    return Array.from(map.values()).sort((a, b) => b.totalSpent - a.totalSpent);
  }, [initialOrders]);

  const filtered = useMemo(() => {
    if (!search.trim()) return customers;
    const q = search.toLowerCase();
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q)
    );
  }, [customers, search]);

  const handleExportCSV = () => {
    const headers = ['Name', 'Email', 'Phone', 'Location', 'Orders', 'Total Spent', 'Last Order'];
    const rows = filtered.map((c) => [
      `"${c.name.replace(/"/g, '""')}"`,
      c.email,
      c.phone,
      `"${c.location.replace(/"/g, '""')}"`,
      String(c.ordersCount),
      c.totalSpent.toFixed(2),
      new Date(c.lastOrderDate).toISOString(),
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zakia-customers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-zinc-700" />
            <span>Customers</span>
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            {customers.length} unique customer records aggregated from storefront orders.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCSV}
          className="px-3 py-2 text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-white rounded-lg transition-colors inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export CSV</span>
        </button>
      </div>

      <div className="bg-white rounded-xl border border-zinc-200/80 shadow-xs p-4 space-y-4">
        <div className="relative max-w-sm">
          <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search customers by name, email, city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-xs pl-8 pr-3 py-2 rounded-lg border border-zinc-300 bg-zinc-50/50 focus:outline-none focus:border-zinc-900"
          />
        </div>

        <div className="overflow-x-auto border-t border-zinc-100 pt-2">
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-zinc-400 text-xs">
              No customers found matching your search.
            </div>
          ) : (
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-200 text-zinc-500 uppercase tracking-wider font-semibold">
                  <th className="py-3 pl-2">Customer</th>
                  <th className="py-3">Contact</th>
                  <th className="py-3">Location</th>
                  <th className="py-3">Orders</th>
                  <th className="py-3">Total Spent</th>
                  <th className="py-3 text-right pr-2">Last Order</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filtered.map((c) => (
                  <tr key={c.email} className="hover:bg-zinc-50/60 transition-colors">
                    <td className="py-3.5 pl-2 font-semibold text-zinc-900">{c.name}</td>
                    <td className="py-3.5 text-zinc-600 space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <Mail className="w-3 h-3 text-zinc-400" />
                        <span>{c.email}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
                        <Phone className="w-3 h-3" />
                        <span>{c.phone}</span>
                      </div>
                    </td>
                    <td className="py-3.5 text-zinc-600">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-zinc-400" />
                        {c.location}
                      </span>
                    </td>
                    <td className="py-3.5">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-800 font-semibold text-[11px]">
                        <ShoppingBag className="w-3 h-3 text-zinc-500" />
                        {c.ordersCount}
                      </span>
                    </td>
                    <td className="py-3.5 font-bold text-zinc-900">
                      {formatCurrency(c.totalSpent)}
                    </td>
                    <td className="py-3.5 text-right pr-2 text-zinc-500">
                      {new Date(c.lastOrderDate).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
