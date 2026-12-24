'use client';

import React, { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Mail,
  Lock,
  User,
  ArrowRight,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Eye,
  EyeOff,
  KeyRound,
  Sparkles,
} from 'lucide-react';
import { loginDemoAdmin, signInAction, signUpAction } from '@/actions/auth';
import { useAuth } from '@/hooks/useAuth';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import {
  evaluatePassword,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
} from '@/lib/utils/password';
import { PasswordChecklist } from '@/components/PasswordChecklist';

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirectTo') || '/';
  const initialTab = searchParams.get('tab') === 'signup' ? 'signup' : 'signin';
  const { isAdmin, isAuthenticated, user, signOut, refresh } = useAuth();

  const [activeTab, setActiveTab] = useState<'signin' | 'signup'>(initialTab);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleQuickDemoLogin = async () => {
    setLoading(true);
    setError(null);
    setSuccessMessage(null);
    try {
      await loginDemoAdmin();
      await refresh();
      window.dispatchEvent(new Event('zakia_auth_updated'));
      setSuccessMessage('Signed in as Store Admin! Redirecting...');
      const target = redirectTo.startsWith('/admin') ? redirectTo : '/admin';
      router.push(target);
      router.refresh();
    } catch {
      setError('Failed to initialize admin session.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setLoading(true);

    try {
      const result = await signInAction({
        email: email.trim(),
        password,
      });

      if (!result.success) {
        setError(result.error || 'Invalid email or password.');
        return;
      }

      await refresh();
      window.dispatchEvent(new Event('zakia_auth_updated'));
      setSuccessMessage(result.message || 'Signed in successfully! Redirecting...');
      const target =
        result.isAdmin && redirectTo === '/' ? '/admin' : redirectTo || '/';
      setTimeout(() => {
        router.push(target);
        router.refresh();
      }, 500);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Sign in failed';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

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
      const result = await signUpAction({
        fullName: name.trim() || 'Zakia Member',
        email: email.trim(),
        password,
      });

      if (!result.success) {
        setError(result.error || 'Could not create account.');
        return;
      }

      if (!result.requiresEmailConfirmation) {
        await refresh();
        window.dispatchEvent(new Event('zakia_auth_updated'));
        setSuccessMessage(result.message || 'Account created and signed in! Redirecting...');
        setTimeout(() => {
          router.push(redirectTo && redirectTo !== '/' ? redirectTo : '/profile');
          router.refresh();
        }, 600);
        return;
      }

      setSuccessMessage(
        result.message ||
          'Account created! Check your email for a confirmation link to activate your account, then sign in.'
      );
      setPassword('');
      setConfirmPassword('');
      setActiveTab('signin');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Sign up failed';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12 sm:py-16 w-full">
      {/* Title */}
      <div className="text-center mb-8">
        <Link
          href="/"
          className="text-2xl sm:text-3xl font-black tracking-tight text-theme-ink uppercase hover:opacity-85 transition-opacity"
        >
          ZAKIA BEAUTY SALON
        </Link>
        <p className="text-xs text-zinc-500 mt-2 font-normal">
          Access your orders, saved addresses, and studio preferences.
        </p>
      </div>

      {/* Already signed-in quick card */}
      {isAuthenticated && (
        <div className="mb-5 p-4 bg-white border border-zinc-200/90 rounded-2xl shadow-xs flex items-center justify-between gap-3 text-xs">
          <div className="min-w-0">
            <p className="text-[11px] text-zinc-400">Currently signed in as</p>
            <p className="font-semibold text-zinc-900 truncate">{user?.email}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/profile"
              className="px-3 py-1.5 rounded-lg bg-zinc-950 text-white font-medium hover:bg-zinc-800 transition-colors"
            >
              Profile
            </Link>
            <button
              type="button"
              onClick={() => signOut({ redirectTo: '/login' })}
              className="px-3 py-1.5 rounded-lg border border-zinc-200 text-red-600 font-medium hover:bg-red-50 transition-colors cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      )}

      <div className="bg-[#f9f9fa] border border-zinc-200/80 rounded-2xl p-6 sm:p-8 shadow-xs">
        {/* Tab Toggle */}
        <div className="grid grid-cols-2 p-1 bg-zinc-200/70 rounded-xl mb-6">
          <button
            type="button"
            onClick={() => {
              setActiveTab('signin');
              setError(null);
              setShowPassword(false);
              setShowConfirmPassword(false);
            }}
            className={`py-2 text-xs font-medium rounded-lg transition-all cursor-pointer ${
              activeTab === 'signin'
                ? 'bg-white text-zinc-950 shadow-xs'
                : 'text-zinc-600 hover:text-zinc-950'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('signup');
              setError(null);
              setShowPassword(false);
              setShowConfirmPassword(false);
            }}
            className={`py-2 text-xs font-medium rounded-lg transition-all cursor-pointer ${
              activeTab === 'signup'
                ? 'bg-white text-zinc-950 shadow-xs'
                : 'text-zinc-600 hover:text-zinc-950'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-5 p-3.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{error}</span>
          </div>
        )}

        {/* Success Alert */}
        {successMessage && (
          <div className="mb-5 p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{successMessage}</span>
          </div>
        )}

        {activeTab === 'signin' ? (
          <form onSubmit={handleSignIn} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full text-xs pl-9 pr-3.5 py-2.5 rounded-lg border border-zinc-300 bg-white text-zinc-900 focus:outline-none focus:border-zinc-900 transition-colors"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-medium text-zinc-700">Password</label>
                <Link
                  href="/forgot-password"
                  className="text-[11px] font-medium text-zinc-500 hover:text-zinc-950 transition-colors underline-offset-4 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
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
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {/* Demo Admin Quick Access */}
            <div className="mt-5 pt-5 border-t border-zinc-200/80">
              <div className="bg-amber-50/80 border border-amber-200/90 rounded-xl p-3.5 text-xs space-y-2.5">
                <div className="flex items-center justify-between text-amber-950">
                  <div className="flex items-center gap-1.5 font-semibold">
                    <KeyRound className="w-3.5 h-3.5 text-amber-700" />
                    <span>Store Admin Quick Access</span>
                  </div>
                  <span className="text-[10px] font-bold bg-amber-200 text-amber-900 px-2 py-0.5 rounded-full uppercase tracking-wider">
                    Demo
                  </span>
                </div>

                <div className="bg-white/80 rounded-lg p-2 border border-amber-200/60 font-mono text-[11px] space-y-0.5 text-neutral-800">
                  <div>
                    <span className="text-neutral-500 font-sans">Email: </span>
                    <strong>admin@zelda.com</strong>
                  </div>
                  <div>
                    <span className="text-neutral-500 font-sans">Password: </span>
                    <strong>admin123</strong>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleQuickDemoLogin}
                  disabled={loading}
                  className="w-full bg-theme-primary hover:bg-theme-primary-hover disabled:bg-neutral-300 text-white font-semibold py-2 px-3 rounded-lg text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {loading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  <span>One-Click Sign In as Admin</span>
                </button>
              </div>
            </div>
          </form>
        ) : (
          <form onSubmit={handleSignUp} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jane Doe"
                  className="w-full text-xs pl-9 pr-3.5 py-2.5 rounded-lg border border-zinc-300 bg-white text-zinc-900 focus:outline-none focus:border-zinc-900 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full text-xs pl-9 pr-3.5 py-2.5 rounded-lg border border-zinc-300 bg-white text-zinc-900 focus:outline-none focus:border-zinc-900 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
                <input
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
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  minLength={PASSWORD_MIN_LENGTH}
                  maxLength={PASSWORD_MAX_LENGTH}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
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
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* Admin Portal shortcut if signed in as admin */}
        {isAdmin && (
          <div className="mt-6 p-3 bg-zinc-900 text-white rounded-xl flex items-center justify-between text-xs">
            <span className="flex items-center gap-2 text-zinc-300">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Admin account active</span>
            </span>
            <Link
              href="/admin"
              className="font-semibold text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1 transition-colors"
            >
              <span>Admin Portal</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />

      <main className="flex-1 flex flex-col items-center justify-center">
        <Suspense fallback={<div className="text-sm text-neutral-400 py-20">Loading auth...</div>}>
          <LoginFormContent />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
