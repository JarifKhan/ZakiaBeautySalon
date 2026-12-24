import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { isSupabaseAvailable } from './health';
import { resolveStaffAccessByEmail } from '@/lib/services/staff';
import {
  getLocalUserById,
  LOCAL_USER_COOKIE,
  verifyLocalSessionToken,
} from '@/lib/services/local-auth';

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  // Check demo admin session cookie
  const isDemoAdmin = request.cookies.get('zelda_admin_session')?.value === 'true';
  if (isDemoAdmin && request.nextUrl.pathname.startsWith('/admin')) {
    return response;
  }

  // Check if live Supabase is connected and reachable
  const isLiveSupabase = await isSupabaseAvailable();
  if (!isLiveSupabase) {
    if (request.nextUrl.pathname.startsWith('/admin') && !isDemoAdmin) {
      // Allow local user accounts that have been granted staff access in /admin/staff
      const localUid = verifyLocalSessionToken(request.cookies.get(LOCAL_USER_COOKIE)?.value);
      if (localUid) {
        const localUser = await getLocalUserById(localUid);
        if (localUser) {
          const staffAccess = await resolveStaffAccessByEmail(
            localUser.email,
            localUser.role === 'admin'
          );
          if (staffAccess.isAdmin) {
            return response;
          }
          const homeUrl = request.nextUrl.clone();
          homeUrl.pathname = '/';
          return NextResponse.redirect(homeUrl);
        }
      }

      const url = request.nextUrl.clone();
      url.pathname = '/login';
      url.searchParams.set('redirectTo', request.nextUrl.pathname);
      return NextResponse.redirect(url);
    }
    return response;
  }

  let user = null;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder-url.supabase.co';
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-anon-key';

  try {
    const supabase = createServerClient(
      supabaseUrl,
      supabaseKey,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) =>
              request.cookies.set(name, value)
            );
            response = NextResponse.next({
              request: {
                headers: request.headers,
              },
            });
            cookiesToSet.forEach(({ name, value, options }) =>
              response.cookies.set(name, value, options)
            );
          },
        },
      }
    );

    const userRes = await supabase.auth.getUser();
    user = userRes.data?.user ?? null;
  } catch {
    user = null;
  }

  if (request.nextUrl.pathname.startsWith('/admin')) {
    if (!user) {
      const url = request.nextUrl.clone();
      url.pathname = '/login';
      url.searchParams.set('redirectTo', request.nextUrl.pathname);
      return NextResponse.redirect(url);
    }

    try {
      const supabase = createServerClient(
        supabaseUrl,
        supabaseKey,
        {
          cookies: {
            getAll() {
              return request.cookies.getAll();
            },
            setAll() {},
          },
        }
      );

      // Check if user is admin via profiles table OR dynamic staff RBAC registry
      let profileIsAdmin = false;
      try {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single();
        profileIsAdmin = profile?.role === 'admin';
      } catch {
        profileIsAdmin = false;
      }

      const staffAccess = await resolveStaffAccessByEmail(user.email, profileIsAdmin);

      if (!staffAccess.isAdmin) {
        const url = request.nextUrl.clone();
        url.pathname = '/';
        return NextResponse.redirect(url);
      }
    } catch {
      // If profile query fails, allow access if session was validated
    }
  }

  return response;
}
