'use client';

import { useCallback, useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import {
  getAuthSessionAction,
  signOutServerAction,
  type AuthSessionUser,
} from '@/actions/auth';
import {
  NO_PERMISSIONS,
  type StaffMember,
  type StaffPermissions,
} from '@/lib/staff-permissions';

export type AppUser = AuthSessionUser;

interface AuthState {
  user: AppUser | null;
  isAdmin: boolean;
  isDemoAdmin: boolean;
  permissions: StaffPermissions;
  staffMember: StaffMember | null;
  loading: boolean;
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    isAdmin: false,
    isDemoAdmin: false,
    permissions: NO_PERMISSIONS,
    staffMember: null,
    loading: true,
  });

  const refresh = useCallback(async () => {
    try {
      const res = await getAuthSessionAction();
      setState({
        user: res.user,
        isAdmin: res.isAdmin,
        isDemoAdmin: res.isDemoAdmin,
        permissions: res.permissions,
        staffMember: res.staffMember,
        loading: false,
      });
    } catch {
      setState({
        user: null,
        isAdmin: false,
        isDemoAdmin: false,
        permissions: NO_PERMISSIONS,
        staffMember: null,
        loading: false,
      });
    }
  }, []);

  useEffect(() => {
    let active = true;
    const supabase = createClient();

    getAuthSessionAction()
      .then((res) => {
        if (!active) return;
        setState({
          user: res.user,
          isAdmin: res.isAdmin,
          isDemoAdmin: res.isDemoAdmin,
          permissions: res.permissions,
          staffMember: res.staffMember,
          loading: false,
        });
      })
      .catch(() => {
        if (!active) return;
        setState({
          user: null,
          isAdmin: false,
          isDemoAdmin: false,
          permissions: NO_PERMISSIONS,
          staffMember: null,
          loading: false,
        });
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      if (active) {
        refresh();
      }
    });

    const handleAuthUpdated = () => {
      if (active) refresh();
    };
    window.addEventListener('zakia_auth_updated', handleAuthUpdated);
    window.addEventListener('zakia_staff_updated', handleAuthUpdated);

    return () => {
      active = false;
      subscription.unsubscribe();
      window.removeEventListener('zakia_auth_updated', handleAuthUpdated);
      window.removeEventListener('zakia_staff_updated', handleAuthUpdated);
    };
  }, [refresh]);

  const signOut = useCallback(
    async (options?: { scope?: 'local' | 'global'; redirectTo?: string }) => {
      try {
        const supabase = createClient();
        await supabase.auth.signOut({
          scope: options?.scope === 'global' ? 'global' : 'local',
        });
      } catch {
        // Ignore offline errors
      }

      try {
        await signOutServerAction(options?.scope === 'global' ? 'global' : 'local');
      } catch {
        // Ignore
      }

      setState({
        user: null,
        isAdmin: false,
        isDemoAdmin: false,
        permissions: NO_PERMISSIONS,
        staffMember: null,
        loading: false,
      });

      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('zakia_auth_updated'));
        const target =
          options?.redirectTo !== undefined
            ? options.redirectTo
            : window.location.pathname.startsWith('/admin')
              ? '/login'
              : '/';
        window.location.href = target;
      }
    },
    []
  );

  const signOutAllDevices = useCallback(
    async (options?: { redirectTo?: string }) => {
      await signOut({
        scope: 'global',
        redirectTo: options?.redirectTo || '/login',
      });
    },
    [signOut]
  );

  return {
    user: state.user,
    loading: state.loading,
    isAuthenticated: Boolean(state.user),
    isAdmin: state.isAdmin,
    isDemoAdmin: state.isDemoAdmin,
    permissions: state.permissions,
    staffMember: state.staffMember,
    signOut,
    signOutAllDevices,
    refresh,
  };
}
