'use client';

import React, { useState, useMemo } from 'react';
import {
  ShoppingBag,
  Search,
  RefreshCw,
  Download,
  X,
  MapPin,
  Mail,
  Phone,
  User,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { AdminOrder } from '@/lib/services/orders';
import { OrderStatus } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { updateOrderStatusAction } from '@/actions/admin-orders';
import { getAdminLiveDataAction } from '@/actions/admin-overview';

interface OrdersAdminViewProps {
  initialOrders: AdminOrder[];
}

const STATUS_TABS: { key: 'all' | OrderStatus; label: string }[] = [
  { key: 'all', label: 'All Orders' },
  { key: 'pending_verification', label: 'Pending Verify' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'processing', label: 'Processing' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'cancelled', label: 'Cancelled' },
];

export function OrdersAdminView({ initialOrders }: OrdersAdminViewProps) {
  const [orders, setOrders] = useState<AdminOrder[]>(initialOrders);
  const [filter, setFilter] = useState<'all' | OrderStatus>('all');
  const [search, setSearch] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const live = await getAdminLiveDataAction();
      setOrders(live.orders);
    } catch {
      showToast('Failed to refresh orders', 'error');
    } finally {
      setRefreshing(false);
    }
  };

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    setUpdatingId(orderId);
    const previous = orders;
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    if (selectedOrder?.id === orderId) {
      setSelectedOrder((prev) => (prev ? { ...prev, status } : null));
    }

    try {
      const res = await updateOrderStatusAction(orderId, status);
      if (!res.success) {
        setOrders(previous);
        showToast(res.error || 'Failed to update order status', 'error');
        return;
      }
      showToast(`Order status updated to ${status.replace('_', ' ')}`);
    } catch {
      setOrders(previous);
      showToast('Failed to update order status', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (filter !== 'all' && o.status !== filter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          o.order_number.toLowerCase().includes(q) ||
          o.customer_name.toLowerCase().includes(q) ||
          o.email.toLowerCase().includes(q) ||
          (o.phone || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [orders, filter, search]);

  const handleExportCSV = () => {
    const headers = ['Order Number', 'Customer', 'Email', 'Phone', 'Payment', 'Total', 'Status', 'Date'];
    const rows = filteredOrders.map((o) => [
      o.order_number,
      `"${(o.customer_name || '').replace(/"/g, '""')}"`,
      o.email,
      o.phone,
      o.payment_method,
      o.total.toFixed(2),
      o.status,
      new Date(o.created_at).toISOString(),
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zakia-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-lg border text-xs font-medium flex items-center gap-2 ${
            toast.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-600" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-zinc-700" />
            <span>Orders</span>
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            Verify orders, update fulfillment statuses, and inspect customer delivery details.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="px-3 py-2 text-xs font-medium bg-white hover:bg-zinc-50 border border-zinc-200 text-zinc-700 rounded-lg transition-colors inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            className="px-3 py-2 text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-white rounded-lg transition-colors inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white rounded-xl border border-zinc-200/80 shadow-xs p-4 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  filter === tab.key
                    ? 'bg-zinc-900 text-white'
                    : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search order #, name, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-xs pl-8 pr-3 py-2 rounded-lg border border-zinc-300 bg-zinc-50/50 focus:outline-none focus:border-zinc-900"
            />
          </div>
        </div>

        {/* Orders Table */}
        <div className="overflow-x-auto border-t border-zinc-100 pt-2">
          {filteredOrders.length === 0 ? (
            <div className="text-center py-12 text-zinc-400 text-xs">
              No orders match your current filter.
            </div>
          ) : (
            <table className="w-full min-w-[720px] text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-200 text-zinc-500 uppercase tracking-wider font-semibold">
                  <th className="py-3 pl-2">Order #</th>
                  <th className="py-3">Customer</th>
                  <th className="py-3">Date</th>
                  <th className="py-3">Payment</th>
                  <th className="py-3">Total</th>
                  <th className="py-3">Status</th>
                  <th className="py-3 text-right pr-2">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 text-zinc-800">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-zinc-50/60 transition-colors">
                    <td className="py-3.5 pl-2 font-mono font-bold text-zinc-900">
                      {order.order_number}
                    </td>
                    <td className="py-3.5">
                      <p className="font-semibold text-zinc-900">{order.customer_name}</p>
                      <p className="text-[11px] text-zinc-500">
                        {order.phone} · {order.email}
                      </p>
                    </td>
                    <td className="py-3.5 text-zinc-500">
                      {new Date(order.created_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="py-3.5">
                      <span className="uppercase text-[10px] font-bold bg-zinc-100 text-zinc-700 px-2 py-0.5 rounded">
                        {order.payment_method.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3.5 font-bold text-zinc-900">
                      {formatCurrency(order.total)}
                    </td>
                    <td className="py-3.5">
                      <select
                        value={order.status}
                        disabled={updatingId === order.id}
                        onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                        className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-zinc-300 bg-white focus:outline-none focus:border-zinc-900 cursor-pointer"
                      >
                        <option value="pending_verification">Pending Verify</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="py-3.5 text-right pr-2">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        className="px-2.5 py-1 rounded-md bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-medium transition-colors cursor-pointer"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Order Details Slide-over Drawer */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setSelectedOrder(null)}
          />
          <div className="relative w-full max-w-md bg-white h-full shadow-2xl border-l border-zinc-200 p-6 overflow-y-auto z-10 flex flex-col justify-between">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-zinc-200">
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-zinc-400 font-semibold">
                    Order Details
                  </span>
                  <h2 className="text-lg font-mono font-bold text-zinc-900">
                    {selectedOrder.order_number}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="p-1.5 rounded-lg hover:bg-zinc-100 text-zinc-500 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <h3 className="font-semibold text-zinc-900 uppercase tracking-wider text-[11px]">
                  Customer Information
                </h3>
                <div className="bg-zinc-50 rounded-xl p-4 border border-zinc-200/80 space-y-2">
                  <div className="flex items-center gap-2 text-zinc-800">
                    <User className="w-3.5 h-3.5 text-zinc-400" />
                    <span className="font-medium">{selectedOrder.customer_name}</span>
                  </div>
                  <div className="flex items-center gap-2 text-zinc-600">
                    <Mail className="w-3.5 h-3.5 text-zinc-400" />
                    <span>{selectedOrder.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-zinc-600">
                    <Phone className="w-3.5 h-3.5 text-zinc-400" />
                    <span>{selectedOrder.phone}</span>
                  </div>
                </div>
              </div>

              {selectedOrder.shipping_address && (
                <div className="space-y-3 text-xs">
                  <h3 className="font-semibold text-zinc-900 uppercase tracking-wider text-[11px]">
                    Shipping Address
                  </h3>
                  <div className="bg-zinc-50 rounded-xl p-4 border border-zinc-200/80 flex items-start gap-2.5 text-zinc-700">
                    <MapPin className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium">{selectedOrder.shipping_address.fullName}</p>
                      <p>{selectedOrder.shipping_address.streetAddress}</p>
                      {selectedOrder.shipping_address.apartment && (
                        <p>{selectedOrder.shipping_address.apartment}</p>
                      )}
                      <p>
                        {selectedOrder.shipping_address.city},{' '}
                        {selectedOrder.shipping_address.state}{' '}
                        {selectedOrder.shipping_address.postalCode}
                      </p>
                      <p>{selectedOrder.shipping_address.country}</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-3 text-xs">
                <h3 className="font-semibold text-zinc-900 uppercase tracking-wider text-[11px]">
                  Fulfillment &amp; Payment
                </h3>
                <div className="bg-zinc-50 rounded-xl p-4 border border-zinc-200/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-500">Payment Method</span>
                    <span className="font-semibold uppercase">
                      {selectedOrder.payment_method.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-500">Items Count</span>
                    <span className="font-semibold">{selectedOrder.items_count}</span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-zinc-200">
                    <span className="font-semibold text-zinc-900">Order Total</span>
                    <span className="text-base font-bold text-zinc-900">
                      {formatCurrency(selectedOrder.total)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-zinc-200 mt-6">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mb-2">
                Update Order Status
              </label>
              <select
                value={selectedOrder.status}
                disabled={updatingId === selectedOrder.id}
                onChange={(e) =>
                  handleStatusChange(selectedOrder.id, e.target.value as OrderStatus)
                }
                className="w-full text-xs font-semibold px-3 py-2.5 rounded-lg border border-zinc-300 bg-white"
              >
                <option value="pending_verification">Pending Verification</option>
                <option value="confirmed">Confirmed</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
