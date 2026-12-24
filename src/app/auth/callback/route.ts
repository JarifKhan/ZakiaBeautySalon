import { connection, NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  await connection();

  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type') as
    | 'signup'
    | 'invite'
    | 'magiclink'
    | 'recovery'
    | 'email_change'
    | 'email'
    | null;
  const nextParam = searchParams.get('next') || (type === 'recovery' ? '/reset-password' : '/');
  const safeNext = nextParam.startsWith('/') && !nextParam.startsWith('//') ? nextParam : '/';

  let lastErrorMessage = '';

  try {
    const supabase = await createClient();

    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        return NextResponse.redirect(`${origin}${safeNext}`);
      }
      lastErrorMessage = error.message || 'Invalid or expired confirmation code.';
    } else if (tokenHash && type) {
      const { error } = await supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type,
      });
      if (!error) {
        return NextResponse.redirect(`${origin}${safeNext}`);
      }
      lastErrorMessage = error.message || 'Invalid or expired verification link.';
    }
  } catch (err) {
    console.error('Auth callback error:', err);
    lastErrorMessage = err instanceof Error ? err.message : 'Authentication callback failed.';
  }

  if (safeNext === '/reset-password' || type === 'recovery') {
    const dest = new URL(`${origin}/reset-password`);
    dest.searchParams.set('error', 'link_expired');
    if (lastErrorMessage) {
      dest.searchParams.set('error_description', lastErrorMessage);
    }
    return NextResponse.redirect(dest);
  }

  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
}
