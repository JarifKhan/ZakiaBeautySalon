'use client';

import React from 'react';
import { Check, Circle } from 'lucide-react';
import { evaluatePassword } from '@/lib/utils/password';

interface PasswordChecklistProps {
  password: string;
}

/**
 * Displays a compact live password strength meter and checklist
 * for Sign Up, Profile Security, and Reset Password forms.
 */
export function PasswordChecklist({ password }: PasswordChecklistProps) {
  if (!password) return null;

  const { score, strengthLabel, rules } = evaluatePassword(password);

  const barColor =
    score <= 2
      ? 'bg-red-500'
      : score === 3
      ? 'bg-amber-500'
      : score === 4
      ? 'bg-blue-500'
      : 'bg-emerald-600';

  const labelColor =
    score <= 2
      ? 'text-red-600'
      : score === 3
      ? 'text-amber-600'
      : score === 4
      ? 'text-blue-600'
      : 'text-emerald-700';

  return (
    <div className="mt-2.5 p-3 rounded-xl bg-white border border-zinc-200/80 space-y-2.5">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-zinc-500 font-medium">Password strength</span>
          <span className={`font-semibold ${labelColor}`}>{strengthLabel}</span>
        </div>
        <div className="grid grid-cols-5 gap-1">
          {[1, 2, 3, 4, 5].map((step) => (
            <div
              key={step}
              className={`h-1 rounded-full transition-colors ${
                score >= step ? barColor : 'bg-zinc-200'
              }`}
            />
          ))}
        </div>
      </div>

      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
        {rules.map((rule) => (
          <li
            key={rule.key}
            className={`flex items-center gap-1.5 text-[11px] transition-colors ${
              rule.met ? 'text-emerald-700' : 'text-zinc-500'
            }`}
          >
            {rule.met ? (
              <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            ) : (
              <Circle className="w-3 h-3 text-zinc-300 shrink-0" />
            )}
            <span>{rule.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
