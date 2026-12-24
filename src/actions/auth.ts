'use server';

import { cookies, headers } from 'next/headers';
import { createClient } from '@/lib/supabase/server';
import { getSupabaseHealthDetail, isSupabaseAvailable } from '@/lib/supabase/health';
import { getOrders, type AdminOrder } from '@/lib/services/orders';
import { resolveStaffAccessByEmail, PRIMARY_OWNER_EMAIL } from '@/lib/services/staff';
import {
  authenticateLocalUser,
  createLocalSessionToken,
  createLocalUser,
  getLocalUserById,
  LOCAL_USER_COOKIE,
  updateLocalUser,
  verifyLocalSessionToken,
} from '@/lib/services/local-auth';
import { evaluatePassword } from '@/lib/utils/password';
import {
  NO_PERMISSIONS,
  SUPER_ADMIN_PERMISSIONS,
  type StaffMember,
  type StaffPermissions,
} from '@/lib/staff-permissions';

const DEMO_ADMIN_COOKIE = 'zelda_admin_session';

export interface AuthSessionUser {
  id: string;
  email: string;
  created_at: string;
  email_confirmed_at: string | null;
  user_metadata: {
    full_name: string;
    address?: string | null;
    shipping_address?: string | null;
    phone?: string | null;
    role?: string;
  };
  app_metadata: {
    provider: string;
    providers: string[];
  };
}

export interface AuthSessionStatus {
  user: AuthSessionUser | null;
  isAdmin: boolean;
  isDemoAdmin: boolean;
  permissions: StaffPermissions;
  staffMember: StaffMember | null;
}

export interface AuthActionResult {
  success: boolean;
  error?: string;
  message?: string;
  requiresEmailConfirmation?: boolean;
  isAdmin?: boolean;
}

async function setLocalSessionCookie(userId: string) {
  const cookieStore = await cookies();
  const hdrs = await headers();
  const proto = hdrs.get('x-forwarded-proto') || '';
  const origin = hdrs.get('origin') || '';
  const isHttps = proto === 'https' || origin.startsWith('https://');

  cookieStore.delete(DEMO_ADMIN_COOKIE);
  cookieStore.set(LOCAL_USER_COOKIE, createLocalSessionToken(userId), {
    httpOnly: true,
    path: '/',
    maxAge: 60 * 60 * 24 * 7, // 7 days
    sameSite: 'lax',
    secure: isHttps,
  });
}

export async function loginDemoAdmin() {
  const cookieStore = await cookies();
  cookieStore.delete(LOCAL_USER_COOKIE);
  cookieStore.set(DEMO_ADMIN_COOKIE, 'true', {
    path: '/',
    maxAge: 60 * 60 * 24 * 7, // 7 days
    sameSite: 'lax',
  });
  return { success: true };
}

function formatReadOnlyAuthError(health: { reason?: string }): string {
  if (health.reason === 'invalid_key') {
    return 'Supabase API key is invalid (401). Please copy the exact NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY from Supabase → Project Settings → API Keys into your environment variables and redeploy.';
  }
  if (health.reason === 'missing_env') {
    return 'Supabase is not configured. Please add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in your deployment environment variables.';
  }
  return 'Authentication service is temporarily unreachable. Please verify your Supabase URL and API keys.';
}

export async function signUpAction(input: {
  fullName: string;
  email: string;
  password: string;
}): Promise<AuthActionResult> {
  try {
    const cleanEmail = input.email.trim().toLowerCase();
    const cleanName = input.fullName.trim() || 'Zakia Member';

    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { success: false, error: 'Please enter a valid email address.' };
    }

    const evaluation = evaluatePassword(input.password);
    if (!evaluation.isValid) {
      return {
        success: false,
        error: evaluation.errorMessage || 'Please choose a stronger password.',
      };
    }

    const health = await getSupabaseHealthDetail();

    // Try live Supabase Auth first when available
    if (health.online) {
      try {
        const supabase = await createClient();
        const hdrs = await headers();
        const origin = hdrs.get('origin') || '';

        const { data, error: authError } = await supabase.auth.signUp({
          email: cleanEmail,
          password: input.password,
          options: {
            emailRedirectTo: origin ? `${origin}/auth/callback?next=/` : undefined,
            data: {
              full_name: cleanName,
              role: 'customer',
            },
          },
        });

        if (authError) {
          return { success: false, error: authError.message || 'Could not create account.' };
        }

        if (data?.session) {
          const cookieStore = await cookies();
          cookieStore.delete(DEMO_ADMIN_COOKIE);
          cookieStore.delete(LOCAL_USER_COOKIE);
          return {
            success: true,
            requiresEmailConfirmation: false,
            message: 'Account created and signed in! Redirecting...',
          };
        }

        return {
          success: true,
          requiresEmailConfirmation: true,
          message:
            'Account created! Check your email for a confirmation link to activate your account, then sign in.',
        };
      } catch (err) {
        return {
          success: false,
          error: err instanceof Error ? err.message : 'Could not create account right now.',
        };
      }
    }

    // Local / Offline mode fallback (works in local dev; returns clear guidance on read-only serverless hosts)
    const created = await createLocalUser({
      email: cleanEmail,
      password: input.password,
      fullName: cleanName,
    });

    if (created.error === 'READONLY_FS') {
      return { success: false, error: formatReadOnlyAuthError(health) };
    }

    if (created.error || !created.user) {
      return { success: false, error: created.error || 'Could not create account.' };
    }

    await setLocalSessionCookie(created.user.id);
    const resolved = await resolveStaffAccessByEmail(created.user.email, false);

    return {
      success: true,
      requiresEmailConfirmation: false,
      isAdmin: resolved.isAdmin,
      message: 'Account created and signed in! Redirecting...',
    };
  } catch (err) {
    console.error('signUpAction error:', err);
    return {
      success: false,
      error: 'Unable to complete sign up right now. Please try again.',
    };
  }
}

export async function signInAction(input: {
  email: string;
  password: string;
}): Promise<AuthActionResult> {
  try {
    const cleanEmail = input.email.trim().toLowerCase();
    const password = input.password;

    if (!cleanEmail || !password) {
      return { success: false, error: 'Please enter both email and password.' };
    }

    const health = await getSupabaseHealthDetail();

    // Try live Supabase Auth first when available (including real Super Admin admin@zelda.com)
    if (health.online) {
      try {
        const supabase = await createClient();
        const { data, error: authError } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });

        if (authError) {
          return { success: false, error: authError.message || 'Invalid email or password.' };
        }

        const cookieStore = await cookies();
        cookieStore.delete(DEMO_ADMIN_COOKIE);
        cookieStore.delete(LOCAL_USER_COOKIE);

        const isAppSuperAdmin = data?.user?.app_metadata?.role === 'super_admin';
        const resolved = await resolveStaffAccessByEmail(
          data?.user?.email,
          isAppSuperAdmin
        );

        return {
          success: true,
          isAdmin: resolved.isAdmin,
          message: 'Signed in successfully! Redirecting...',
        };
      } catch (err) {
        return {
          success: false,
          error: err instanceof Error ? err.message : 'Sign in failed.',
        };
      }
    }

    // Local / Offline mode fallback: Super Admin credentials
    if (cleanEmail === PRIMARY_OWNER_EMAIL && password === 'admin123') {
      await loginDemoAdmin();
      return { success: true, isAdmin: true, message: 'Signed in successfully! Redirecting...' };
    }

    // Local / Offline mode fallback: local registered accounts
    const auth = await authenticateLocalUser(cleanEmail, password);
    if (auth.error || !auth.user) {
      if (health.reason === 'invalid_key') {
        return { success: false, error: formatReadOnlyAuthError(health) };
      }
      return { success: false, error: auth.error || 'Invalid email or password.' };
    }

    await setLocalSessionCookie(auth.user.id);
    const resolved = await resolveStaffAccessByEmail(auth.user.email, auth.user.role === 'admin');

    return {
      success: true,
      isAdmin: resolved.isAdmin,
      message: 'Signed in successfully! Redirecting...',
    };
  } catch (err) {
    console.error('signInAction error:', err);
    return {
      success: false,
      error: 'Unable to sign in right now. Please try again.',
    };
  }
}

export async function updateAccountAction(input: {
  email?: string;
  password?: string;
  address?: string;
  fullName?: string;
}): Promise<AuthActionResult> {
  if (input.password !== undefined) {
    const evaluation = evaluatePassword(input.password);
    if (!evaluation.isValid) {
      return {
        success: false,
        error: evaluation.errorMessage || 'Please choose a stronger password.',
      };
    }
  }

  if (input.email !== undefined) {
    const cleanEmail = input.email.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { success: false, error: 'Please enter a valid email address.' };
    }
  }

  // Try Supabase first if online and user has a Supabase session
  try {
    const isOnline = await isSupabaseAvailable();
    if (isOnline) {
      const supabase = await createClient();
      const { data } = await supabase.auth.getUser();
      if (data?.user) {
        const payload: {
          email?: string;
          password?: string;
          data?: Record<string, unknown>;
        } = {};

        if (input.email) payload.email = input.email.trim().toLowerCase();
        if (input.password) payload.password = input.password;
        if (input.address !== undefined || input.fullName !== undefined) {
          payload.data = {
            ...(input.address !== undefined
              ? { address: input.address.trim(), shipping_address: input.address.trim() }
              : {}),
            ...(input.fullName !== undefined ? { full_name: input.fullName.trim() } : {}),
          };
        }

        const { error } = await supabase.auth.updateUser(payload);
        if (error) {
          return { success: false, error: error.message || 'Unable to update account.' };
        }
        return {
          success: true,
          message: input.email
            ? `Check ${input.email.trim()} for a confirmation link to finish the change.`
            : 'Account updated.',
        };
      }
    }
  } catch {
    // Fall through to local account update
  }

  // Local session update
  const cookieStore = await cookies();
  const localUserId = verifyLocalSessionToken(cookieStore.get(LOCAL_USER_COOKIE)?.value);
  if (!localUserId) {
    return { success: false, error: 'Please sign in again to update your account.' };
  }

  const updated = await updateLocalUser(localUserId, input);
  if (updated.error === 'READONLY_FS') {
    const health = await getSupabaseHealthDetail();
    return { success: false, error: formatReadOnlyAuthError(health) };
  }
  if (updated.error) {
    return { success: false, error: updated.error };
  }

  return {
    success: true,
    message: input.email ? 'Email address updated.' : 'Account updated.',
  };
}

export async function requestPasswordResetAction(
  email: string
): Promise<AuthActionResult> {
  try {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { success: false, error: 'Please enter a valid email address.' };
    }

    const health = await getSupabaseHealthDetail();
    if (!health.online) {
      return { success: false, error: formatReadOnlyAuthError(health) };
    }

    const supabase = await createClient();
    const hdrs = await headers();
    const proto = hdrs.get('x-forwarded-proto') || 'http';
    const host = hdrs.get('x-forwarded-host') || hdrs.get('host') || '';
    const origin = hdrs.get('origin') || (host ? `${proto}://${host}` : '');

    const redirectTo = origin
      ? `${origin.replace(/\/$/, '')}/auth/callback?next=/reset-password`
      : undefined;

    const { error: resetError } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
      redirectTo,
    });

    if (resetError) {
      const msg = resetError.message || 'Unable to send password reset email.';
      if (resetError.status === 429 || msg.toLowerCase().includes('rate limit')) {
        return {
          success: false,
          error:
            'Email rate limit reached. Supabase free tier allows a few recovery emails per hour—please wait a few minutes or configure Custom SMTP in Supabase.',
        };
      }
      return { success: false, error: msg };
    }

    return {
      success: true,
      message: "If an account exists for that email, we've sent a password reset link.",
    };
  } catch (err) {
    console.error('requestPasswordResetAction error:', err);
    return {
      success: false,
      error: 'Unable to process your password reset request right now. Please try again.',
    };
  }
}

export async function logoutAdmin() {
  const cookieStore = await cookies();
  cookieStore.delete(DEMO_ADMIN_COOKIE);
  cookieStore.delete(LOCAL_USER_COOKIE);

  try {
    const isOnline = await isSupabaseAvailable();
    if (isOnline) {
      const supabase = await createClient();
      await supabase.auth.signOut();
    }
  } catch {
    // Ignore Supabase signout errors in offline/demo mode
  }

  return { success: true };
}

export async function signOutServerAction(scope: 'local' | 'global' = 'local') {
  const cookieStore = await cookies();
  cookieStore.delete(DEMO_ADMIN_COOKIE);
  cookieStore.delete(LOCAL_USER_COOKIE);

  try {
    const isOnline = await isSupabaseAvailable();
    if (isOnline) {
      const supabase = await createClient();
      await supabase.auth.signOut({ scope: scope === 'global' ? 'global' : 'local' });
    }
  } catch {
    // Ignore errors if offline
  }

  return { success: true };
}

export async function getAuthSessionAction(): Promise<AuthSessionStatus> {
  const cookieStore = await cookies();
  const isDemoAdmin = cookieStore.get(DEMO_ADMIN_COOKIE)?.value === 'true';
  const localUserId = verifyLocalSessionToken(cookieStore.get(LOCAL_USER_COOKIE)?.value);

  try {
    const isOnline = await isSupabaseAvailable();
    if (isOnline) {
      const supabase = await createClient();
      const { data } = await supabase.auth.getUser();
      const sbUser = data?.user;

      if (sbUser) {
        let role = sbUser.app_metadata?.role === 'super_admin' ? 'admin' : 'customer';
        try {
          const { data: profile } = await supabase
            .from('profiles')
            .select('role, full_name, phone')
            .eq('id', sbUser.id)
            .single();
          if (profile?.role) {
            role = profile.role;
          }
        } catch {
          // Profile row may not exist yet
        }

        const resolved = await resolveStaffAccessByEmail(
          sbUser.email,
          role === 'admin' || sbUser.app_metadata?.role === 'super_admin'
        );

        const isAdmin = resolved.isAdmin || isDemoAdmin;
        const permissions = isDemoAdmin
          ? { ...SUPER_ADMIN_PERMISSIONS }
          : resolved.permissions;

        const user: AuthSessionUser = {
          id: sbUser.id,
          email: sbUser.email || '',
          created_at: sbUser.created_at || new Date().toISOString(),
          email_confirmed_at: sbUser.email_confirmed_at ?? null,
          user_metadata: {
            full_name:
              (sbUser.user_metadata?.full_name as string) ||
              resolved.staff?.name ||
              sbUser.email?.split('@')[0] ||
              'Member',
            address: (sbUser.user_metadata?.address as string | null) ?? null,
            shipping_address: (sbUser.user_metadata?.shipping_address as string | null) ?? null,
            phone: (sbUser.user_metadata?.phone as string | null) ?? null,
            role: isAdmin ? 'admin' : role,
          },
          app_metadata: {
            provider: (sbUser.app_metadata?.provider as string) || 'email',
            providers: (sbUser.app_metadata?.providers as string[]) || ['email'],
          },
        };

        return {
          user,
          isAdmin,
          isDemoAdmin,
          permissions,
          staffMember: resolved.staff,
        };
      }
    }
  } catch {
    // Fall back to local/demo session check
  }

  // Check local registered user session
  if (localUserId) {
    const localUser = await getLocalUserById(localUserId);
    if (localUser) {
      const resolved = await resolveStaffAccessByEmail(
        localUser.email,
        localUser.role === 'admin'
      );

      const isAdmin = resolved.isAdmin || isDemoAdmin;
      const permissions = isDemoAdmin
        ? { ...SUPER_ADMIN_PERMISSIONS }
        : resolved.permissions;

      return {
        user: {
          id: localUser.id,
          email: localUser.email,
          created_at: localUser.created_at,
          email_confirmed_at: localUser.created_at,
          user_metadata: {
            full_name: localUser.full_name,
            address: localUser.address ?? null,
            shipping_address: localUser.address ?? null,
            phone: localUser.phone ?? null,
            role: isAdmin ? 'admin' : localUser.role,
          },
          app_metadata: {
            provider: 'email',
            providers: ['email'],
          },
        },
        isAdmin,
        isDemoAdmin,
        permissions,
        staffMember: resolved.staff,
      };
    }
  }

  if (isDemoAdmin) {
    const resolvedOwner = await resolveStaffAccessByEmail(PRIMARY_OWNER_EMAIL, true);
    return {
      user: {
        id: 'demo-admin',
        email: PRIMARY_OWNER_EMAIL,
        created_at: new Date().toISOString(),
        email_confirmed_at: new Date().toISOString(),
        user_metadata: {
          full_name: resolvedOwner.staff?.name || 'Zakia Store Owner',
          role: 'admin',
        },
        app_metadata: {
          provider: 'email',
          providers: ['email'],
        },
      },
      isAdmin: true,
      isDemoAdmin: true,
      permissions: { ...SUPER_ADMIN_PERMISSIONS },
      staffMember: resolvedOwner.staff,
    };
  }

  return {
    user: null,
    isAdmin: false,
    isDemoAdmin: false,
    permissions: { ...NO_PERMISSIONS },
    staffMember: null,
  };
}

export async function getMyOrdersAction(): Promise<AdminOrder[]> {
  const session = await getAuthSessionAction();
  if (!session.user?.email) {
    return [];
  }

  const allOrders = await getOrders();
  const targetEmail = session.user.email.toLowerCase();
  return allOrders.filter((o) => o.email.toLowerCase() === targetEmail);
}
