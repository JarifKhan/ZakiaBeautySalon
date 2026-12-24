import { Suspense } from 'react';
import { connection } from 'next/server';
import { getOrders } from '@/lib/services/orders';
import { OrdersAdminView } from '@/components/admin/OrdersAdminView';

async function OrdersContent() {
  await connection();
  const orders = await getOrders();
  return <OrdersAdminView initialOrders={orders} />;
}

export default function AdminOrdersPage() {
  return (
    <Suspense
      fallback={
        <div className="p-12 text-center text-xs text-zinc-500">Loading orders...</div>
      }
    >
      <OrdersContent />
    </Suspense>
  );
}
