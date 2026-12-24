import { Suspense } from 'react';
import { connection } from 'next/server';
import { getOrders } from '@/lib/services/orders';
import { CustomersAdminView } from '@/components/admin/CustomersAdminView';

async function CustomersContent() {
  await connection();
  const orders = await getOrders();
  return <CustomersAdminView initialOrders={orders} />;
}

export default function AdminCustomersPage() {
  return (
    <Suspense
      fallback={
        <div className="p-12 text-center text-xs text-zinc-500">Loading customers...</div>
      }
    >
      <CustomersContent />
    </Suspense>
  );
}
