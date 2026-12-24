'use client';

import React, { useState } from 'react';
import { Lock, Eye, EyeOff, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { updateAccountAction } from '@/actions/auth';
import type { AppUser } from '@/hooks/useAuth';
import {
  evaluatePassword,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
} from '@/lib/utils/password';
import { PasswordChecklist } from '@/components/PasswordChecklist';

interface ChangePasswordSectionProps {
  user: AppUser | null;
  isDemoAdmin?: boolean;
}

export function ChangePasswordSection({ user, isDemoAdmin = false }: ChangePasswordSectionProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  if (!user) return null;

  const resetFields = () => {
    setNewPassword('');
    setConfirmPassword('');
    setShowNew(false);
    setShowConfirm(false);
    setError(null);
  };

  const handleToggleOpen = () => {
    if (isSaving) return;
    if (isEditing) {
      resetFields();
      setIsEditing(false);
    } else {
      setError(null);
      setIsEditing(true);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isDemoAdmin) {
      setError('Password changes are disabled for the local demo admin session.');
      return;
    }

    const evaluation = evaluatePassword(newPassword);
    if (!evaluation.isValid) {
      setError(evaluation.errorMessage || 'Please choose a stronger password.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    setIsSaving(true);
    try {
      const result = await updateAccountAction({ password: newPassword });

      if (!result.success) {
        setError(result.error || 'Unable to update password.');
        return;
      }

      resetFields();
      setIsEditing(false);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 4000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to update password right now.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-zinc-900 font-sans">Security</h2>
          {savedNotice && (
            <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 font-medium animate-in fade-in">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Password updated</span>
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleToggleOpen}
          disabled={isSaving}
          className="px-3 py-1 bg-zinc-100 hover:bg-zinc-200 text-[#005bd4] text-xs font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-50"
        >
          {isEditing ? 'Cancel' : 'Change password'}
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-zinc-200/80 p-4 shadow-xs">
        {isEditing ? (
          <form onSubmit={handleChangePassword} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{error}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="profile-new-password"
                className="block text-xs font-medium text-zinc-700 mb-1.5"
              >
                New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
                <input
                  id="profile-new-password"
                  type={showNew ? 'text' : 'password'}
                  required
                  minLength={PASSWORD_MIN_LENGTH}
                  maxLength={PASSWORD_MAX_LENGTH}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 8 chars, upper, lower, number & symbol"
                  className="w-full text-xs pl-9 pr-10 py-2 rounded-lg border border-zinc-300 bg-white text-zinc-900 focus:outline-none focus:border-zinc-900 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowNew((prev) => !prev)}
                  aria-label={showNew ? 'Hide new password' : 'Show new password'}
                  className="absolute right-3 top-2 p-0.5 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                >
                  {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <PasswordChecklist password={newPassword} />
            </div>

            <div>
              <label
                htmlFor="profile-confirm-password"
                className="block text-xs font-medium text-zinc-700 mb-1.5"
              >
                Confirm New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
                <input
                  id="profile-confirm-password"
                  type={showConfirm ? 'text' : 'password'}
                  required
                  minLength={PASSWORD_MIN_LENGTH}
                  maxLength={PASSWORD_MAX_LENGTH}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full text-xs pl-9 pr-10 py-2 rounded-lg border border-zinc-300 bg-white text-zinc-900 focus:outline-none focus:border-zinc-900 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  aria-label={
                    showConfirm ? 'Hide confirm password' : 'Show confirm password'
                  }
                  className="absolute right-3 top-2 p-0.5 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={handleToggleOpen}
                disabled={isSaving}
                className="px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-3.5 py-1.5 bg-[#005bd4] hover:bg-[#004bb5] disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Updating...</span>
                  </>
                ) : (
                  <span>Update password</span>
                )}
              </button>
            </div>
          </form>
        ) : (
          <div className="flex items-center justify-between text-xs sm:text-sm">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-zinc-100 flex items-center justify-center text-zinc-600 shrink-0">
                <Lock className="w-4 h-4 stroke-[1.8]" />
              </div>
              <span className="text-zinc-900 font-normal">Password</span>
            </div>
            <span className="text-zinc-400 font-mono text-xs tracking-widest">••••••••••••</span>
          </div>
        )}
      </div>
    </section>
  );
}
