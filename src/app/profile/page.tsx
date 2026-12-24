'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { MapPin, ShieldCheck, ArrowRight, Loader2, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { updateAccountAction } from '@/actions/auth';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ChangePasswordSection } from '@/components/ChangePasswordSection';

export default function ProfilePage() {
  const router = useRouter();
  const { user, signOut, signOutAllDevices, isAdmin, isDemoAdmin, loading, refresh } = useAuth();

  const [customEmail, setCustomEmail] = useState<string | null>(null);
  const displayEmail = customEmail !== null ? customEmail : user?.email || '';
  const [isEditingEmail, setIsEditingEmail] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [isSavingEmail, setIsSavingEmail] = useState(false);
  const [emailNotice, setEmailNotice] = useState<string | null>(null);

  const [savedAddress, setSavedAddress] = useState<string | null>(null);
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [addressInput, setAddressInput] = useState('');
  const [isSavingAddress, setIsSavingAddress] = useState(false);
  const [addressSavedNotice, setAddressSavedNotice] = useState(false);

  const [isSigningOutAll, setIsSigningOutAll] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login?redirectTo=/profile');
    }
  }, [loading, user, router]);

  useEffect(() => {
    let active = true;
    if (!user) return;
    const meta = user.user_metadata || {};
    const metaAddress = (meta.address || meta.shipping_address) as string | undefined;

    Promise.resolve().then(() => {
      if (!active) return;
      let foundAddress = '';
      if (metaAddress && metaAddress.trim()) {
        foundAddress = metaAddress.trim();
      } else {
        try {
          const key = `zakia_profile_${user.id || user.email}`;
          const cached = localStorage.getItem(key);
          if (cached) {
            const parsed = JSON.parse(cached);
            if (parsed.address) foundAddress = parsed.address;
          }
        } catch {
          // Ignore storage read errors
        }
      }

      if (foundAddress) {
        setSavedAddress(foundAddress);
        setAddressInput(foundAddress);
      }
    });

    return () => {
      active = false;
    };
  }, [user]);

  const address = savedAddress;
  const setAddress = setSavedAddress;

  const handleSaveEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = emailInput.trim();
    if (!cleanEmail) return;

    if (cleanEmail.toLowerCase() === (user?.email || '').toLowerCase()) {
      setIsEditingEmail(false);
      return;
    }

    if (isDemoAdmin) {
      setEmailNotice('Email changes are disabled for the local demo admin session.');
      setIsEditingEmail(false);
      return;
    }

    setIsSavingEmail(true);
    setEmailNotice(null);
    try {
      const result = await updateAccountAction({ email: cleanEmail });

      if (!result.success) {
        setEmailNotice(result.error || 'Could not update email right now.');
        return;
      }

      await refresh();
      setCustomEmail(null);
      setIsEditingEmail(false);
      setEmailNotice(result.message || 'Email updated.');
    } catch {
      setEmailNotice('Could not update your email right now. Please try again.');
    } finally {
      setIsSavingEmail(false);
    }
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanAddress = addressInput.trim();
    if (!cleanAddress || !user) return;

    setIsSavingAddress(true);
    try {
      try {
        const key = `zakia_profile_${user.id || user.email}`;
        localStorage.setItem(key, JSON.stringify({ address: cleanAddress }));
      } catch {
        // Ignore localStorage error
      }

      if (!isDemoAdmin) {
        await updateAccountAction({ address: cleanAddress });
        await refresh();
      }

      setAddress(cleanAddress);
      setIsAddingAddress(false);
      setAddressSavedNotice(true);
      setTimeout(() => setAddressSavedNotice(false), 3000);
    } catch {
      // Saved locally
      setAddress(cleanAddress);
      setIsAddingAddress(false);
    } finally {
      setIsSavingAddress(false);
    }
  };

  const handleSignOut = async () => {
    await signOut({ redirectTo: '/' });
  };

  const handleSignOutAllDevices = async () => {
    setIsSigningOutAll(true);
    try {
      await signOutAllDevices({ redirectTo: '/login' });
    } catch {
      await signOut({ redirectTo: '/login' });
    } finally {
      setIsSigningOutAll(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header variant="account" />

      <div className="flex-1 w-full bg-white px-4 sm:px-6 pt-6 sm:pt-10 pb-20">
        <div className="max-w-[1160px] mx-auto">
          {loading || !user ? (
            <div className="py-24 flex flex-col items-center justify-center gap-3 text-zinc-500">
              <Loader2 className="w-6 h-6 animate-spin text-zinc-700" />
              <p className="text-xs">Loading your account...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-16">
              {/* LEFT SIDEBAR: Orders, Profile, Admin Portal */}
              <aside className="md:col-span-3 flex flex-col justify-between min-h-[280px] sm:min-h-[420px]">
                <div>
                  <nav className="flex flex-col gap-2.5">
                    <Link
                      href="/orders"
                      className="text-left text-base sm:text-[17px] font-sans font-normal text-zinc-500 hover:text-black transition-colors"
                    >
                      Orders
                    </Link>

                    <Link
                      href="/profile"
                      className="text-left text-base sm:text-[17px] font-sans font-bold text-black transition-colors"
                    >
                      Profile
                    </Link>
                  </nav>

                  {isAdmin && (
                    <div className="mt-8 pt-6 border-t border-zinc-100">
                      <Link
                        href="/admin"
                        className="w-full flex items-center justify-between px-3.5 py-2.5 bg-zinc-950 hover:bg-zinc-800 text-white rounded-lg text-xs font-medium transition-colors shadow-xs group"
                      >
                        <span className="flex items-center gap-2">
                          <ShieldCheck className="w-4 h-4 text-emerald-400" />
                          <span>Admin Portal</span>
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-zinc-400 group-hover:translate-x-0.5 transition-transform" />
                      </Link>
                      <p className="mt-1.5 text-[11px] text-emerald-600 font-medium">
                        Admin privileges active
                      </p>
                    </div>
                  )}
                </div>

                <div className="pt-12 sm:pt-24">
                  <Link
                    href="/"
                    className="text-xs text-zinc-400 hover:text-black transition-colors underline-offset-4 hover:underline"
                  >
                    Back to storefront
                  </Link>
                </div>
              </aside>

              {/* MAIN CONTENT AREA */}
              <main className="md:col-span-9 flex justify-start">
                <div className="w-full max-w-[640px] space-y-7">
                  {/* SECTION 1: Contact */}
                  <section>
                    <div className="flex items-center justify-between mb-2">
                      <h2 className="text-sm font-semibold text-zinc-900 font-sans">Contact</h2>
                      <button
                        type="button"
                        onClick={() => {
                          setEmailInput(displayEmail);
                          setIsEditingEmail(!isEditingEmail);
                        }}
                        className="px-3 py-1 bg-zinc-100 hover:bg-zinc-200 text-[#005bd4] text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                      >
                        {isEditingEmail ? 'Cancel' : 'Edit'}
                      </button>
                    </div>

                    <div className="bg-white rounded-2xl border border-zinc-200/80 p-4 shadow-xs">
                      {isEditingEmail ? (
                        <form onSubmit={handleSaveEmail} className="flex items-center gap-3">
                          <input
                            type="email"
                            required
                            value={emailInput}
                            onChange={(e) => setEmailInput(e.target.value)}
                            className="flex-1 px-3 py-1.5 text-xs text-zinc-900 border border-zinc-300 rounded-lg focus:outline-none focus:border-black"
                          />
                          <button
                            type="submit"
                            disabled={isSavingEmail}
                            className="px-3 py-1.5 bg-[#005bd4] hover:bg-[#004bb5] disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                          >
                            {isSavingEmail ? 'Saving...' : 'Save'}
                          </button>
                        </form>
                      ) : (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs sm:text-sm">
                            <span className="text-zinc-400 font-normal">Name</span>
                            <span className="text-zinc-900 font-normal">
                              {user.user_metadata?.full_name || 'Member'}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-xs sm:text-sm pt-2 border-t border-zinc-100">
                            <span className="text-zinc-400 font-normal">Email</span>
                            <span className="text-zinc-900 font-normal">
                              {displayEmail || 'No email set'}
                            </span>
                          </div>
                        </div>
                      )}
                      {emailNotice && (
                        <p className="mt-2 text-[11px] text-zinc-500">{emailNotice}</p>
                      )}
                    </div>
                  </section>

                  {/* SECTION 2: Addresses */}
                  <section>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <h2 className="text-sm font-semibold text-zinc-900 font-sans">
                          Addresses
                        </h2>
                        {addressSavedNotice && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 font-medium animate-in fade-in">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Saved</span>
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsAddingAddress(!isAddingAddress)}
                        className="px-3 py-1 bg-zinc-100 hover:bg-zinc-200 text-[#005bd4] text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                      >
                        {isAddingAddress ? 'Cancel' : address ? 'Edit' : 'Add'}
                      </button>
                    </div>

                    <div className="bg-white rounded-2xl border border-zinc-200/80 p-4 shadow-xs min-h-[76px] flex items-center">
                      {isAddingAddress ? (
                        <form
                          onSubmit={handleSaveAddress}
                          className="w-full flex items-center gap-3"
                        >
                          <input
                            type="text"
                            placeholder="Enter full shipping address..."
                            value={addressInput}
                            onChange={(e) => setAddressInput(e.target.value)}
                            className="flex-1 px-3 py-1.5 text-xs text-zinc-900 border border-zinc-300 rounded-lg focus:outline-none focus:border-black"
                          />
                          <button
                            type="submit"
                            disabled={isSavingAddress || !addressInput.trim()}
                            className="px-3 py-1.5 bg-[#005bd4] hover:bg-[#004bb5] disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                          >
                            {isSavingAddress ? (
                              <>
                                <Loader2 className="w-3 h-3 animate-spin" />
                                <span>Saving...</span>
                              </>
                            ) : (
                              'Save'
                            )}
                          </button>
                        </form>
                      ) : (
                        <div className="flex items-center gap-3.5">
                          <div className="w-9 h-9 rounded-xl bg-zinc-100 flex items-center justify-center text-zinc-600 shrink-0">
                            <MapPin className="w-4 h-4 stroke-[1.8]" />
                          </div>
                          <span className="text-xs sm:text-sm text-zinc-500 font-normal">
                            {address || 'No addresses added'}
                          </span>
                        </div>
                      )}
                    </div>
                  </section>

                  {/* SECTION 3: Security (Change Password) */}
                  <ChangePasswordSection user={user} isDemoAdmin={isDemoAdmin} />

                  {/* SECTION 4: Sign out actions */}
                  <div className="pt-2 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="h-9 px-4 border border-zinc-300 rounded-lg text-xs font-medium text-zinc-900 hover:bg-zinc-50 transition-colors shadow-2xs cursor-pointer"
                    >
                      Sign out
                    </button>

                    <button
                      type="button"
                      onClick={handleSignOutAllDevices}
                      disabled={isSigningOutAll}
                      className="text-xs font-normal text-[#005bd4] hover:underline cursor-pointer disabled:opacity-50 inline-flex items-center gap-1.5"
                    >
                      {isSigningOutAll && (
                        <Loader2 className="w-3 h-3 animate-spin text-[#005bd4]" />
                      )}
                      <span>
                        {isSigningOutAll
                          ? 'Signing out of all devices...'
                          : 'Sign out of all devices'}
                      </span>
                    </button>
                  </div>
                </div>
              </main>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}
