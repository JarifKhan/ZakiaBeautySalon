'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Lock,
  ArrowRight,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Mail,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { getAuthSessionAction, updateAccountAction } from '@/actions/auth';
import {
  evaluatePassword,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
} from '@/lib/utils/password';
import { PasswordChecklist } from '@/components/PasswordChecklist';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [hasValidSession, setHasValidSession] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    let active = true;
    const supabase = createClient();

    const verifyRecoverySession = async () => {
      try {
        const urlError = searchParams.get('error');
        const urlErrorDesc = searchParams.get('error_description');
        const code = searchParams.get('code');
        const tokenHash = searchParams.get('token_hash');
        const type = searchParams.get('type');

        if (urlError) {
          if (active) {
            setHasValidSession(false);
            setError(
              urlErrorDesc ||
                'This password reset link is invalid or has expired. Please request a new one.'
            );
            setCheckingSession(false);
          }
          return;
        }

        // Handle hash error parameters if Supabase redirected with #error=...
        if (typeof window !== 'undefined' && window.location.hash) {
          const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
          const hashError = hashParams.get('error_description') || hashParams.get('error');
          if (hashError) {
            if (active) {
              setHasValidSession(false);
              setError(hashError);
              setCheckingSession(false);
            }
            return;
          }

          // Handle implicit flow tokens in hash (#access_token=...&refresh_token=...)
          const accessToken = hashParams.get('access_token');
          const refreshToken = hashParams.get('refresh_token');
          if (accessToken && refreshToken) {
            await supabase.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken,
            });
          }
        }

        // Handle direct PKCE ?code=... landing if user bypassed /auth/callback
        if (code) {
          const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
          if (exchangeError) {
            if (active) {
              setHasValidSession(false);
              setError(
                exchangeError.message ||
                  'This password reset link has expired or was opened in a different browser. Please request a new one.'
              );
              setCheckingSession(false);
            }
            return;
          }
        } else if (tokenHash && type === 'recovery') {
          const { error: otpError } = await supabase.auth.verifyOtp({
            token_hash: tokenHash,
            type: 'recovery',
          });
          if (otpError) {
            if (active) {
              setHasValidSession(false);
              setError(
                otpError.message ||
                  'This password reset link is invalid or has expired. Please request a new one.'
              );
              setCheckingSession(false);
            }
            return;
          }
        }

        const { data } = await supabase.auth.getUser();
        let authenticated = Boolean(data?.user);

        if (!authenticated) {
          const serverSession = await getAuthSessionAction();
          authenticated = Boolean(serverSession.user && !serverSession.isDemoAdmin);
        }

        if (active) {
          if (authenticated) {
            setHasValidSession(true);
            setError(null);
          } else {
            setHasValidSession(false);
            setError(
              'Your password reset link is missing, expired, or was opened in a different browser. Please request a fresh link.'
            );
          }
          setCheckingSession(false);
        }
      } catch {
        if (active) {
          setHasValidSession(false);
          setError('Could not verify your reset link. Please request a new one.');
          setCheckingSession(false);
        }
      }
    };

    verifyRecoverySession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (active && (event === 'PASSWORD_RECOVERY' || event === 'SIGNED_IN')) {
        setHasValidSession(true);
        setError(null);
        setCheckingSession(false);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const evaluation = evaluatePassword(password);
    if (!evaluation.isValid) {
      setError(evaluation.errorMessage || 'Please choose a stronger password.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      // Try server action first (uses SSR recovery cookies set by /auth/callback)
      const serverResult = await updateAccountAction({ password });
      if (!serverResult.success) {
        // Fallback to browser client session if recovery happened via URL hash
        const supabase = createClient();
        const { error: resetError } = await supabase.auth.updateUser({
          password,
        });
        if (resetError) {
          setError(
            resetError.message ||
              serverResult.error ||
              'Unable to update password. Please request a new reset link.'
          );
          return;
        }
      }

      window.dispatchEvent(new Event('zakia_auth_updated'));
      setSuccess(true);
      setTimeout(() => {
        router.push('/profile');
        router.refresh();
      }, 1500);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to update password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md w-full mx-auto px-4 py-16">
      <div className="text-center mb-8">
        <Link
          href="/"
          className="text-2xl sm:text-3xl font-black tracking-tight text-theme-ink uppercase hover:opacity-85 transition-opacity"
        >
          ZAKIA BEAUTY SALON
        </Link>
        <h1 className="text-base font-semibold text-zinc-900 mt-4">Create new password</h1>
        <p className="text-xs text-zinc-500 mt-1.5">
          Use at least 8 characters with uppercase, lowercase, a number, and a special character.
        </p>
      </div>

      <div className="bg-[#f9f9fa] border border-zinc-200/80 rounded-2xl p-6 sm:p-8 shadow-xs">
        {checkingSession ? (
          <div className="py-10 flex flex-col items-center justify-center gap-3 text-center">
            <Loader2 className="w-6 h-6 animate-spin text-zinc-600" />
            <p className="text-xs text-zinc-500">Verifying your password reset link...</p>
          </div>
        ) : success ? (
          <div className="text-center space-y-5 py-2">
            <div className="w-11 h-11 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-sm font-semibold text-zinc-900">
                Password updated successfully
              </h2>
              <p className="text-xs text-zinc-500 leading-relaxed">
                Your new password is active. Redirecting you to your account...
              </p>
            </div>
            <Link
              href="/profile"
              className="w-full py-3 bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-medium uppercase tracking-wider rounded-lg transition-colors inline-flex items-center justify-center gap-2"
            >
              <span>Go to Profile</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : !hasValidSession ? (
          <div className="text-center space-y-5 py-2">
            <div className="w-11 h-11 rounded-full bg-red-50 border border-red-200 text-red-600 flex items-center justify-center mx-auto">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-sm font-semibold text-zinc-900">Reset link expired or invalid</h2>
              <p className="text-xs text-zinc-500 leading-relaxed">
                {error || 'Please request a new password reset link and open it in the same browser.'}
              </p>
            </div>
            <Link
              href="/forgot-password"
              className="w-full py-3 bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-medium uppercase tracking-wider rounded-lg transition-colors inline-flex items-center justify-center gap-2"
            >
              <Mail className="w-4 h-4" />
              <span>Request New Reset Link</span>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{error}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="new-password"
                className="block text-xs font-medium text-zinc-700 mb-1.5"
              >
                New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
                <input
                  id="new-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={PASSWORD_MIN_LENGTH}
                  maxLength={PASSWORD_MAX_LENGTH}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 8 chars, upper, lower, number & symbol"
                  className="w-full text-xs pl-9 pr-10 py-2.5 rounded-lg border border-zinc-300 bg-white text-zinc-900 focus:outline-none focus:border-zinc-900 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-2.5 p-0.5 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <PasswordChecklist password={password} />
            </div>

            <div>
              <label
                htmlFor="confirm-new-password"
                className="block text-xs font-medium text-zinc-700 mb-1.5"
              >
                Confirm New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
                <input
                  id="confirm-new-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  minLength={PASSWORD_MIN_LENGTH}
                  maxLength={PASSWORD_MAX_LENGTH}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full text-xs pl-9 pr-10 py-2.5 rounded-lg border border-zinc-300 bg-white text-zinc-900 focus:outline-none focus:border-zinc-900 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  className="absolute right-3 top-2.5 p-0.5 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-zinc-950 hover:bg-zinc-800 disabled:bg-zinc-400 text-white text-xs font-medium uppercase tracking-wider rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span>Update Password</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      <main className="flex-1 flex items-center justify-center">
        <Suspense
          fallback={
            <div className="max-w-md mx-auto px-4 py-24 flex justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-zinc-500" />
            </div>
          }
        >
          <ResetPasswordContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
