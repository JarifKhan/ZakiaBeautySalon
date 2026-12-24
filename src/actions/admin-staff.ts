'use server';

import { revalidatePath } from 'next/cache';
import { getAuthSessionAction } from '@/actions/auth';
import {
  getStaffMembers,
  saveStaffMember,
  deleteStaffMember,
} from '@/lib/services/staff';
import {
  StaffMember,
  StaffPermissions,
  StaffRolePreset,
} from '@/lib/staff-permissions';

async function requireStaffManager() {
  const session = await getAuthSessionAction();
  if (!session.isAdmin || !session.permissions.can_manage_staff) {
    throw new Error('Permission required: Admin Access & Staff Roles.');
  }
  return session;
}

export async function getStaffMembersAction(): Promise<{
  success: boolean;
  data?: StaffMember[];
  error?: string;
}> {
  try {
    await requireStaffManager();
    const data = await getStaffMembers();
    return { success: true, data };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to load staff list.',
    };
  }
}

export async function saveStaffMemberAction(input: {
  id?: string;
  email: string;
  name: string;
  role_title: StaffRolePreset;
  permissions: StaffPermissions;
  status: 'active' | 'suspended';
}): Promise<{ success: boolean; member?: StaffMember; error?: string }> {
  try {
    await requireStaffManager();
    const member = await saveStaffMember(input);
    revalidatePath('/admin/staff');
    revalidatePath('/admin');
    return { success: true, member };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to save staff permissions.',
    };
  }
}

export async function deleteStaffMemberAction(
  id: string
): Promise<{ success: boolean; error?: string }> {
  try {
    await requireStaffManager();
    const removed = await deleteStaffMember(id);
    if (!removed) {
      return { success: false, error: 'Staff member not found.' };
    }
    revalidatePath('/admin/staff');
    revalidatePath('/admin');
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to revoke staff access.',
    };
  }
}
