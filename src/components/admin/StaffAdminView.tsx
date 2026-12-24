'use client';

import React, { useState } from 'react';
import {
  ShieldCheck,
  UserPlus,
  Pencil,
  Trash2,
  CheckCircle2,
  XCircle,
  X,
  Save,
  Check,
  Search,
  Key,
  Loader2,
} from 'lucide-react';
import {
  StaffMember,
  StaffRolePreset,
  StaffPermissions,
  ROLE_PRESET_PERMISSIONS,
  PERMISSION_DEFINITIONS,
} from '@/lib/staff-permissions';
import {
  getStaffMembersAction,
  saveStaffMemberAction,
  deleteStaffMemberAction,
} from '@/actions/admin-staff';

interface StaffAdminViewProps {
  initialStaff: StaffMember[];
}

const ROLE_PRESETS: StaffRolePreset[] = [
  'Super Admin',
  'Store Manager',
  'Inventory Specialist',
  'Fulfillment Officer',
  'Marketing Lead',
  'Custom',
];

export function StaffAdminView({ initialStaff }: StaffAdminViewProps) {
  const [staff, setStaff] = useState<StaffMember[]>(initialStaff);
  const [searchQuery, setSearchQuery] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);
  const [formEmail, setFormEmail] = useState('');
  const [formName, setFormName] = useState('');
  const [formRole, setFormRole] = useState<StaffRolePreset>('Store Manager');
  const [formPermissions, setFormPermissions] = useState<StaffPermissions>({
    ...ROLE_PRESET_PERMISSIONS['Store Manager'],
  });
  const [formStatus, setFormStatus] = useState<'active' | 'suspended'>('active');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const reloadStaff = async () => {
    const res = await getStaffMembersAction();
    if (res.success && res.data) {
      setStaff(res.data);
      window.dispatchEvent(new Event('zakia_staff_updated'));
    }
  };

  const filteredStaff = staff.filter((s) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      s.name.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      s.role_title.toLowerCase().includes(q)
    );
  });

  const handleOpenAdd = () => {
    setEditingStaff(null);
    setFormEmail('');
    setFormName('');
    setFormRole('Store Manager');
    setFormPermissions({ ...ROLE_PRESET_PERMISSIONS['Store Manager'] });
    setFormStatus('active');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (member: StaffMember) => {
    setEditingStaff(member);
    setFormEmail(member.email);
    setFormName(member.name);
    setFormRole(member.role_title);
    setFormPermissions({ ...member.permissions });
    setFormStatus(member.status);
    setIsModalOpen(true);
  };

  const handleRolePresetChange = (role: StaffRolePreset) => {
    setFormRole(role);
    if (role !== 'Custom') {
      setFormPermissions({ ...ROLE_PRESET_PERMISSIONS[role] });
    }
  };

  const handlePermissionToggle = (key: keyof StaffPermissions) => {
    setFormPermissions((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
    setFormRole('Custom');
  };

  const handleSaveStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formEmail.trim() || !formName.trim()) {
      showToast('Email and Name are required', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await saveStaffMemberAction({
        id: editingStaff ? editingStaff.id : undefined,
        email: formEmail.trim().toLowerCase(),
        name: formName.trim(),
        role_title: formRole,
        permissions: formPermissions,
        status: formStatus,
      });

      if (!res.success) {
        showToast(res.error || 'Failed to save staff permissions', 'error');
        return;
      }

      showToast(editingStaff ? 'Staff permissions updated' : 'New staff account assigned');
      setIsModalOpen(false);
      await reloadStaff();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (member: StaffMember) => {
    if (member.is_owner) {
      showToast('Store Owner account access is permanent and cannot be suspended.', 'error');
      return;
    }
    const nextStatus = member.status === 'active' ? 'suspended' : 'active';
    const res = await saveStaffMemberAction({
      id: member.id,
      email: member.email,
      name: member.name,
      role_title: member.role_title,
      permissions: member.permissions,
      status: nextStatus,
    });

    if (!res.success) {
      showToast(res.error || 'Failed to update status', 'error');
      return;
    }
    showToast(`Account for ${member.name} is now ${nextStatus}`);
    await reloadStaff();
  };

  const handleDelete = async (member: StaffMember) => {
    if (member.is_owner) {
      showToast('Store Owner account cannot be revoked.', 'error');
      return;
    }
    if (
      !confirm(
        `Revoke admin access for "${member.email}"? They will become a regular customer account.`
      )
    ) {
      return;
    }

    const res = await deleteStaffMemberAction(member.id);
    if (!res.success) {
      showToast(res.error || 'Failed to revoke access', 'error');
      return;
    }

    showToast(`Revoked admin access for "${member.email}"`);
    await reloadStaff();
  };

  const getRoleBadge = (role: StaffRolePreset) => {
    switch (role) {
      case 'Super Admin':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'Store Manager':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Inventory Specialist':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Fulfillment Officer':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Marketing Lead':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      default:
        return 'bg-zinc-100 text-zinc-800 border-zinc-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Alert */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl shadow-xl border text-xs font-medium flex items-center gap-2 ${
            toast.type === 'success'
              ? 'bg-zinc-950 text-white border-zinc-800'
              : 'bg-red-50 text-red-800 border-red-200'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          ) : (
            <XCircle className="w-4 h-4 text-red-500" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl font-bold tracking-tight text-zinc-900">
              Admin Panel Access &amp; Staff Permissions
            </h1>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-50 text-purple-700 border border-purple-200">
              RBAC Security
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-0.5">
            Assign staff accounts and manage granular access controls across orders, products, inventory, content, analytics, and settings.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-medium rounded-lg shadow-xs transition-colors cursor-pointer self-start sm:self-auto"
        >
          <UserPlus className="w-4 h-4" />
          <span>Assign New Staff</span>
        </button>
      </div>

      {/* Storefront Security & Admin Portal Button Access Notice (Exact Diyaara Card) */}
      <div className="bg-gradient-to-r from-zinc-950 via-zinc-900 to-zinc-950 text-white rounded-xl p-5 border border-zinc-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1 max-w-xl">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold tracking-tight">
              Admin Portal Storefront Access Registry
            </h3>
          </div>
          <p className="text-xs text-zinc-300 leading-relaxed">
            Strict Access Control: Only the active emails listed below will see the{' '}
            <strong>Admin Portal</strong> button on the storefront header and gain entry to permitted admin modules. Regular customer accounts never see admin controls.
          </p>
        </div>
        <div className="bg-zinc-800/80 px-4 py-2.5 rounded-lg border border-zinc-700/80 shrink-0">
          <p className="text-[10px] uppercase font-mono text-zinc-400">Authorized Admin Emails</p>
          <p className="text-base font-bold text-emerald-400 font-mono">
            {staff.filter((s) => s.status === 'active').length} Accounts Granted Access
          </p>
        </div>
      </div>

      {/* Summary KPI Badges */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-zinc-200/80 shadow-xs flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-bold text-zinc-900">{staff.length} Members</div>
            <div className="text-[11px] text-zinc-500">Authorized Admin Accounts</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-zinc-200/80 shadow-xs flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-bold text-zinc-900">
              {staff.filter((s) => s.status === 'active').length} Active
            </div>
            <div className="text-[11px] text-zinc-500">Live Granular Access</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-zinc-200/80 shadow-xs flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Key className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-bold text-zinc-900">
              {staff.filter((s) => s.permissions.can_manage_content).length} Content Editors
            </div>
            <div className="text-[11px] text-zinc-500">Permitted to edit Storefront CMS</div>
          </div>
        </div>
      </div>

      {/* Staff Accounts Table */}
      <div className="bg-white rounded-xl border border-zinc-200/80 shadow-xs overflow-hidden">
        <div className="p-3 border-b border-zinc-100 flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search staff by name, email, or role..."
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-900 focus:outline-none focus:border-zinc-900"
            />
          </div>
          <span className="text-xs text-zinc-400">
            {filteredStaff.length} {filteredStaff.length === 1 ? 'account' : 'accounts'} configured
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-xs">
            <thead className="bg-zinc-50/80 text-zinc-500 font-medium border-b border-zinc-200/80">
              <tr>
                <th className="px-4 py-3">Staff Member &amp; Email</th>
                <th className="px-4 py-3">Role Preset</th>
                <th className="px-4 py-3">Storefront Admin Button</th>
                <th className="px-4 py-3">Active Module Controls</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filteredStaff.map((member) => {
                const perms = member.permissions;
                const isSuper = member.role_title === 'Super Admin' || member.is_owner;

                return (
                  <tr key={member.id} className="hover:bg-zinc-50/60 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-zinc-950 text-white font-bold flex items-center justify-center text-xs shrink-0 shadow-2xs">
                          {member.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-semibold text-zinc-900 flex items-center gap-1.5">
                            <span>{member.name}</span>
                            {member.is_owner && (
                              <span className="text-[9px] uppercase font-bold bg-zinc-900 text-white px-1.5 py-0.5 rounded">
                                Owner
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-zinc-400 font-mono">{member.email}</div>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${getRoleBadge(
                          member.role_title
                        )}`}
                      >
                        {member.role_title}
                      </span>
                    </td>

                    <td className="px-4 py-3">
                      {member.status === 'active' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                          <span>Button Visible</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-zinc-100 text-zinc-500 border border-zinc-200">
                          <XCircle className="w-3 h-3 text-zinc-400 shrink-0" />
                          <span>Button Hidden</span>
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3">
                      {isSuper ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200">
                          <Check className="w-3 h-3" />
                          <span>Full Unrestricted Access</span>
                        </span>
                      ) : (
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {perms.can_manage_orders && (
                            <span className="bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded text-[10px] font-medium border border-amber-200">
                              Orders
                            </span>
                          )}
                          {perms.can_manage_products && (
                            <span className="bg-zinc-100 text-zinc-700 px-1.5 py-0.5 rounded text-[10px] font-medium">
                              Products
                            </span>
                          )}
                          {perms.can_manage_inventory && (
                            <span className="bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded text-[10px] font-medium border border-emerald-200">
                              Inventory
                            </span>
                          )}
                          {perms.can_manage_customers && (
                            <span className="bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded text-[10px] font-medium border border-indigo-200">
                              Customers
                            </span>
                          )}
                          {perms.can_manage_content && (
                            <span className="bg-rose-50 text-rose-700 px-1.5 py-0.5 rounded text-[10px] font-medium border border-rose-200">
                              Content
                            </span>
                          )}
                          {perms.can_view_analytics && (
                            <span className="bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded text-[10px] font-medium border border-blue-200">
                              Analytics
                            </span>
                          )}
                          {perms.can_manage_settings && (
                            <span className="bg-zinc-100 text-zinc-700 px-1.5 py-0.5 rounded text-[10px] font-medium">
                              Settings
                            </span>
                          )}
                          {perms.can_manage_staff && (
                            <span className="bg-purple-50 text-purple-700 px-1.5 py-0.5 rounded text-[10px] font-medium border border-purple-200">
                              Staff
                            </span>
                          )}
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(member)}
                        disabled={Boolean(member.is_owner)}
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider border transition-colors ${
                          member.status === 'active'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                            : 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100'
                        } ${member.is_owner ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'}`}
                      >
                        {member.status}
                      </button>
                    </td>

                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(member)}
                          className="p-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 rounded-lg transition-colors cursor-pointer"
                          title="Edit permissions"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        {!member.is_owner && (
                          <button
                            type="button"
                            onClick={() => handleDelete(member)}
                            className="p-1.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            title="Revoke admin access"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assign / Edit Staff Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-zinc-200 shadow-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-zinc-900">
                  {editingStaff ? 'Edit Staff Permissions' : 'Assign New Staff Member'}
                </h2>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Configure role presets and module-level RBAC access.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-zinc-400 hover:text-zinc-800 rounded-lg hover:bg-zinc-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveStaff} className="p-6 space-y-5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-zinc-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Ayesha Khan"
                    className="w-full px-3 py-2 rounded-lg border border-zinc-300 bg-white focus:outline-none focus:border-zinc-900"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-zinc-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    disabled={Boolean(editingStaff?.is_owner)}
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="staff@zakiabeautysalon.com"
                    className="w-full px-3 py-2 rounded-lg border border-zinc-300 bg-white disabled:bg-zinc-100 focus:outline-none focus:border-zinc-900"
                  />
                </div>
              </div>

              {/* Role Preset Selector */}
              <div>
                <label className="block font-semibold text-zinc-700 mb-2">Role Preset</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {ROLE_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      disabled={Boolean(editingStaff?.is_owner) && preset !== 'Super Admin'}
                      onClick={() => handleRolePresetChange(preset)}
                      className={`px-3 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 ${
                        formRole === preset
                          ? 'bg-zinc-950 text-white border-zinc-950'
                          : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-400'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* Granular Permission Checkboxes */}
              <div>
                <label className="block font-semibold text-zinc-700 mb-2">
                  Granular Module Permissions
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {PERMISSION_DEFINITIONS.map((perm) => {
                    const checked = formPermissions[perm.key];
                    return (
                      <label
                        key={perm.key}
                        className={`p-3 rounded-xl border flex items-start gap-2.5 transition-colors cursor-pointer ${
                          checked
                            ? 'bg-emerald-50/60 border-emerald-200'
                            : 'bg-zinc-50/50 border-zinc-200 hover:bg-zinc-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={Boolean(editingStaff?.is_owner)}
                          onChange={() => handlePermissionToggle(perm.key)}
                          className="mt-0.5 rounded border-zinc-300"
                        />
                        <div>
                          <div className="font-semibold text-zinc-900">{perm.label}</div>
                          <div className="text-[11px] text-zinc-500 leading-snug mt-0.5">
                            {perm.description}
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {!editingStaff?.is_owner && (
                <div>
                  <label className="block font-semibold text-zinc-700 mb-1.5">Account Status</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as 'active' | 'suspended')}
                    className="px-3 py-2 rounded-lg border border-zinc-300 bg-white font-semibold"
                  >
                    <option value="active">Active (Admin Portal Visible)</option>
                    <option value="suspended">Suspended (Access Revoked)</option>
                  </select>
                </div>
              )}

              <div className="pt-4 border-t border-zinc-200 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-medium text-zinc-700 hover:bg-zinc-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-950 hover:bg-zinc-800 disabled:bg-zinc-400 text-white text-xs font-semibold cursor-pointer"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Save className="w-3.5 h-3.5" />
                  )}
                  <span>{editingStaff ? 'Save Permissions' : 'Assign Staff'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
