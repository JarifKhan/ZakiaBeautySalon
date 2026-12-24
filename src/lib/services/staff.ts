import fs from 'fs/promises';
import path from 'path';
import {
  StaffMember,
  StaffPermissions,
  StaffRolePreset,
  SUPER_ADMIN_PERMISSIONS,
  NO_PERMISSIONS,
  normalizePermissions,
  normalizeRoleTitle,
} from '@/lib/staff-permissions';
import { isSupabaseAvailable } from '@/lib/supabase/health';
import { createAdminClient, hasValidAdminKey } from '@/lib/supabase/admin';
import { createClient as createServerClient } from '@/lib/supabase/server';

const STAFF_FILE = path.join(process.cwd(), 'src', 'lib', 'data', 'staff-members.json');

export const PRIMARY_OWNER_EMAIL = 'admin@zelda.com';

const DEFAULT_STAFF: StaffMember[] = [
  {
    id: 'owner-zakia-primary',
    email: PRIMARY_OWNER_EMAIL,
    name: 'Zakia Store Owner',
    role_title: 'Super Admin',
    permissions: { ...SUPER_ADMIN_PERMISSIONS },
    status: 'active',
    created_at: '2026-01-01T00:00:00.000Z',
    last_active: new Date().toISOString(),
    is_owner: true,
  },
];

function normalizeStaffList(rawList: unknown[]): StaffMember[] {
  const normalized: StaffMember[] = rawList.map((raw) => {
    const item = (raw || {}) as Record<string, unknown>;
    const email = String(item.email || '').trim().toLowerCase();
    const isOwner = Boolean(item.is_owner) || email === PRIMARY_OWNER_EMAIL;
    return {
      id: String(item.id || crypto.randomUUID()),
      email,
      name: String(item.name || email.split('@')[0] || 'Staff Member'),
      role_title: isOwner ? 'Super Admin' : normalizeRoleTitle(item.role_title),
      permissions: isOwner
        ? { ...SUPER_ADMIN_PERMISSIONS }
        : normalizePermissions(item.permissions as Partial<StaffPermissions>),
      status: isOwner ? 'active' : item.status === 'suspended' ? 'suspended' : 'active',
      created_at: String(item.created_at || new Date().toISOString()),
      last_active: String(item.last_active || new Date().toISOString()),
      is_owner: isOwner,
    };
  });

  if (!normalized.some((s) => s.email === PRIMARY_OWNER_EMAIL)) {
    normalized.unshift({
      ...DEFAULT_STAFF[0],
      permissions: { ...SUPER_ADMIN_PERMISSIONS },
    });
  }

  return normalized;
}

async function getDbClient() {
  if (hasValidAdminKey()) {
    return createAdminClient();
  }
  return await createServerClient();
}

async function readStaffFile(): Promise<StaffMember[]> {
  try {
    const raw = await fs.readFile(STAFF_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return DEFAULT_STAFF.map((s) => ({ ...s, permissions: { ...s.permissions } }));
    }
    return normalizeStaffList(parsed);
  } catch {
    return DEFAULT_STAFF.map((s) => ({ ...s, permissions: { ...s.permissions } }));
  }
}

async function writeStaffFile(members: StaffMember[]): Promise<void> {
  try {
    await fs.mkdir(path.dirname(STAFF_FILE), { recursive: true });
    await fs.writeFile(STAFF_FILE, JSON.stringify(members, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to write staff-members.json:', err);
  }
}

export async function getStaffMembers(): Promise<StaffMember[]> {
  if (await isSupabaseAvailable()) {
    try {
      const supabase = await getDbClient();
      const { data, error } = await supabase
        .from('staff_members')
        .select('*')
        .order('created_at', { ascending: true });

      if (!error && Array.isArray(data)) {
        return normalizeStaffList(data);
      }
    } catch {
      // Fall back to local JSON if table hasn't been created yet
    }
  }

  return await readStaffFile();
}

export async function saveStaffMember(input: {
  id?: string;
  email: string;
  name: string;
  role_title: StaffRolePreset;
  permissions: StaffPermissions;
  status: 'active' | 'suspended';
}): Promise<StaffMember> {
  const cleanEmail = input.email.trim().toLowerCase();
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
    throw new Error('Please enter a valid email address.');
  }

  const members = await getStaffMembers();
  const existingIndex = members.findIndex(
    (m) => (input.id && m.id === input.id) || m.email.toLowerCase() === cleanEmail
  );

  const existing = existingIndex >= 0 ? members[existingIndex] : null;
  const isOwner = Boolean(existing?.is_owner) || cleanEmail === PRIMARY_OWNER_EMAIL;

  if (isOwner && input.status === 'suspended') {
    throw new Error('Store Owner account access is permanent and cannot be suspended.');
  }

  const now = new Date().toISOString();
  const saved: StaffMember = {
    id: existing?.id || input.id || crypto.randomUUID(),
    email: isOwner ? PRIMARY_OWNER_EMAIL : cleanEmail,
    name: input.name.trim() || existing?.name || cleanEmail.split('@')[0],
    role_title: isOwner ? 'Super Admin' : normalizeRoleTitle(input.role_title),
    permissions: isOwner
      ? { ...SUPER_ADMIN_PERMISSIONS }
      : input.role_title === 'Super Admin'
      ? { ...SUPER_ADMIN_PERMISSIONS }
      : normalizePermissions(input.permissions),
    status: isOwner ? 'active' : input.status === 'suspended' ? 'suspended' : 'active',
    created_at: existing?.created_at || now,
    last_active: now,
    is_owner: isOwner,
  };

  if (await isSupabaseAvailable()) {
    try {
      const supabase = await getDbClient();
      const { error } = await supabase.from('staff_members').upsert(
        {
          id: saved.id,
          email: saved.email,
          name: saved.name,
          role_title: saved.role_title,
          permissions: saved.permissions,
          status: saved.status,
          is_owner: Boolean(saved.is_owner),
          created_at: saved.created_at,
          last_active: saved.last_active,
        },
        { onConflict: 'email' }
      );
      if (!error) {
        return saved;
      }
      console.warn('Supabase staff_members upsert failed, trying local fallback:', error.message);
    } catch (err) {
      console.warn('Supabase staff_members write error:', err);
    }
  }

  if (existingIndex >= 0) {
    members[existingIndex] = saved;
  } else {
    members.push(saved);
  }

  await writeStaffFile(members);
  return saved;
}

export async function deleteStaffMember(id: string): Promise<boolean> {
  const members = await getStaffMembers();
  const target = members.find((m) => m.id === id);
  if (!target) {
    return false;
  }

  if (target.is_owner || target.email.toLowerCase() === PRIMARY_OWNER_EMAIL) {
    throw new Error('Store Owner account cannot be revoked.');
  }

  if (await isSupabaseAvailable()) {
    try {
      const supabase = await getDbClient();
      const { error } = await supabase.from('staff_members').delete().eq('id', id);
      if (!error) {
        return true;
      }
      console.warn('Supabase staff_members delete failed, trying local fallback:', error.message);
    } catch (err) {
      console.warn('Supabase staff_members delete error:', err);
    }
  }

  const remaining = members.filter((m) => m.id !== id);
  await writeStaffFile(remaining);
  return true;
}

export interface ResolvedAccess {
  isAdmin: boolean;
  permissions: StaffPermissions;
  staff: StaffMember | null;
}

export async function resolveStaffAccessByEmail(
  email?: string | null,
  fallbackIsProfileAdmin = false
): Promise<ResolvedAccess> {
  if (!email) {
    return {
      isAdmin: false,
      permissions: { ...NO_PERMISSIONS },
      staff: null,
    };
  }

  const clean = email.trim().toLowerCase();
  const members = await getStaffMembers();
  const found = members.find((m) => m.email.toLowerCase() === clean);

  if (found) {
    if (found.status !== 'active') {
      return {
        isAdmin: false,
        permissions: { ...NO_PERMISSIONS },
        staff: found,
      };
    }

    return {
      isAdmin: true,
      permissions: found.is_owner
        ? { ...SUPER_ADMIN_PERMISSIONS }
        : normalizePermissions(found.permissions),
      staff: found,
    };
  }

  if (fallbackIsProfileAdmin) {
    return {
      isAdmin: true,
      permissions: { ...SUPER_ADMIN_PERMISSIONS },
      staff: {
        id: 'supabase-admin',
        email: clean,
        name: clean.split('@')[0] || 'Admin',
        role_title: 'Super Admin',
        permissions: { ...SUPER_ADMIN_PERMISSIONS },
        status: 'active',
        created_at: new Date().toISOString(),
        last_active: new Date().toISOString(),
      },
    };
  }

  return {
    isAdmin: false,
    permissions: { ...NO_PERMISSIONS },
    staff: null,
  };
}
