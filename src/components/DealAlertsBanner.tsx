'use client';

import React, { useState } from 'react';
import { Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';

interface DealAlertsBannerProps {
  badge?: string;
  headline?: string;
  subtitle?: string;
  buttonLabel?: string;
}

export function DealAlertsBanner({
  badge = 'Zakia Deal Alerts',
  headline = 'BE THE FIRST TO SCORE NEW WOW! FINDS',
  subtitle = 'Sign up for weekly designer markdowns, Banarasi silk restocks, Kundan jewelry drops, and exclusive salon spa offers.',
  buttonLabel = 'Sign Up',
}: DealAlertsBannerProps) {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
    setEmail('');
  };

  return (
    <section className="relative w-full overflow-hidden bg-brand-red-600 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest bg-white/15 px-3 py-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{badge}</span>
            </div>
            <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight leading-none text-white">
              {headline}
            </h2>
            <p className="text-sm md:text-base text-white/90 max-w-xl">{subtitle}</p>
          </div>

          <div className="lg:col-span-5">
            {submitted ? (
              <div className="bg-white/15 border border-white/30 p-6 flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-white shrink-0 mt-0.5" />
                <div>
                  <p className="font-black uppercase text-sm text-white">
                    You&apos;re on the VIP list!
                  </p>
                  <p className="text-xs text-white/90 mt-1">
                    Watch your inbox for exclusive Zakia Beauty Salon deals and studio promotions.
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="flex flex-col sm:flex-row gap-2">
                  <label htmlFor="deal-alert-email" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="deal-alert-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="flex-1 bg-white px-4 py-3.5 text-sm text-gray-900 placeholder:text-gray-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="bg-gray-900 hover:bg-black text-white font-black uppercase tracking-wider text-xs px-6 py-3.5 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
                  >
                    <span>{buttonLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-[11px] text-white/80">
                  Unsubscribe anytime. Receive updates on designer arrivals and salon specials.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
