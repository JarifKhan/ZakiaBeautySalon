import { Suspense } from 'react';
import { connection } from 'next/server';
import { getStaffMembers } from '@/lib/services/staff';
import { StaffAdminView } from '@/components/admin/StaffAdminView';

async function StaffContent() {
  await connection();
  const staff = await getStaffMembers();
  return <StaffAdminView initialStaff={staff} />;
}

export default function AdminStaffPage() {
  return (
    <Suspense
      fallback={
        <div className="p-12 text-center text-xs text-zinc-500">
          Loading admin access &amp; staff roles...
        </div>
      }
    >
      <StaffContent />
    </Suspense>
  );
}
