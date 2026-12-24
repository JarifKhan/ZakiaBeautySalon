// Shared (client + server) staff roles and granular permission presets (matching Diyaara RBAC)

export interface StaffPermissions {
  can_view_analytics: boolean; // Sales analysis & reports
  can_manage_inventory: boolean; // Stock levels & inventory alerts
  can_manage_products: boolean; // Catalog & pricing
  can_manage_orders: boolean; // Orders & fulfillment
  can_manage_customers: boolean; // Customer profiles & spend
  can_manage_content: boolean; // Homepage sections, hero, banners & lookbook
  can_manage_settings: boolean; // Shipping thresholds & store settings
  can_manage_staff: boolean; // Admin access & staff roles
}

export type StaffPermission = keyof StaffPermissions;

export type StaffRolePreset =
  | 'Super Admin'
  | 'Store Manager'
  | 'Inventory Specialist'
  | 'Fulfillment Officer'
  | 'Marketing Lead'
  | 'Custom';

export interface StaffMember {
  id: string;
  email: string;
  name: string;
  role_title: StaffRolePreset;
  permissions: StaffPermissions;
  status: 'active' | 'suspended';
  created_at: string;
  last_active: string;
  is_owner?: boolean;
}

export const SUPER_ADMIN_PERMISSIONS: StaffPermissions = {
  can_view_analytics: true,
  can_manage_inventory: true,
  can_manage_products: true,
  can_manage_orders: true,
  can_manage_customers: true,
  can_manage_content: true,
  can_manage_settings: true,
  can_manage_staff: true,
};

export const NO_PERMISSIONS: StaffPermissions = {
  can_view_analytics: false,
  can_manage_inventory: false,
  can_manage_products: false,
  can_manage_orders: false,
  can_manage_customers: false,
  can_manage_content: false,
  can_manage_settings: false,
  can_manage_staff: false,
};

export const ROLE_PRESET_PERMISSIONS: Record<StaffRolePreset, StaffPermissions> = {
  'Super Admin': SUPER_ADMIN_PERMISSIONS,
  'Store Manager': {
    can_view_analytics: true,
    can_manage_inventory: true,
    can_manage_products: true,
    can_manage_orders: true,
    can_manage_customers: true,
    can_manage_content: true,
    can_manage_settings: true,
    can_manage_staff: false,
  },
  'Inventory Specialist': {
    ...NO_PERMISSIONS,
    can_manage_inventory: true,
    can_manage_products: true,
  },
  'Fulfillment Officer': {
    ...NO_PERMISSIONS,
    can_manage_orders: true,
    can_manage_customers: true,
  },
  'Marketing Lead': {
    ...NO_PERMISSIONS,
    can_view_analytics: true,
    can_manage_content: true,
  },
  Custom: NO_PERMISSIONS,
};

export const PERMISSION_DEFINITIONS: {
  key: StaffPermission;
  label: string;
  description: string;
}[] = [
  {
    key: 'can_manage_orders',
    label: 'Order Fulfillment',
    description: 'View orders, inspect addresses, export CSV, and update statuses.',
  },
  {
    key: 'can_manage_products',
    label: 'Product Catalog & Pricing',
    description: 'Add, edit, price, upload images, and delete storefront products.',
  },
  {
    key: 'can_manage_inventory',
    label: 'Inventory & Stock Allocation',
    description: 'Monitor low-stock alerts and adjust product stock quantities.',
  },
  {
    key: 'can_manage_customers',
    label: 'Customer Profiles',
    description: 'View customer directories, lifetime spend, and export customer lists.',
  },
  {
    key: 'can_manage_content',
    label: 'Storefront Content Manager',
    description: 'Edit hero banners, category circles, promo tiles, stories, and lookbook.',
  },
  {
    key: 'can_view_analytics',
    label: 'Sales Analytics & Reports',
    description: 'View net sales, average order value, payment mix, and catalog reports.',
  },
  {
    key: 'can_manage_settings',
    label: 'Shipping & Store Settings',
    description: 'Configure free shipping threshold, flat-rate fees, and store health.',
  },
  {
    key: 'can_manage_staff',
    label: 'Admin Access & Staff Roles',
    description: 'Assign staff accounts, suspend access, and configure RBAC permissions.',
  },
];

const ROLE_TITLES = Object.keys(ROLE_PRESET_PERMISSIONS) as StaffRolePreset[];

export function normalizeRoleTitle(value: unknown): StaffRolePreset {
  return ROLE_TITLES.includes(value as StaffRolePreset) ? (value as StaffRolePreset) : 'Custom';
}

export function normalizePermissions(value: unknown): StaffPermissions {
  const input = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>;
  const result = { ...NO_PERMISSIONS };
  for (const key of Object.keys(result) as StaffPermission[]) {
    result[key] = input[key] === true;
  }
  return result;
}
