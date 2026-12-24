'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  FileText,
  Sparkles,
  ExternalLink,
  Save,
  RotateCcw,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  Loader2,
  LayoutTemplate,
  CircleDot,
  Grid2x2,
  BookOpen,
  Megaphone,
  ArrowUp,
  ArrowDown,
  Upload,
} from 'lucide-react';
import type {
  StorefrontContent,
  CircleCategoryItem,
  PromoTileItem,
  EditorialStoryItem,
  LookbookTileItem,
} from '@/types/content';
import {
  saveStorefrontContentAction,
  resetStorefrontContentAction,
} from '@/actions/admin-content';
import { uploadContentImageAction } from '@/actions/storage';

interface ContentAdminViewProps {
  initialContent: StorefrontContent;
}

type ContentTab = 'hero' | 'circles' | 'promos' | 'stories' | 'wow_lookbook';

export function ContentAdminView({ initialContent }: ContentAdminViewProps) {
  const [content, setContent] = useState<StorefrontContent>(initialContent);
  const [activeTab, setActiveTab] = useState<ContentTab>('hero');
  const [isSaving, setIsSaving] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [isUploadingHeroImage, setIsUploadingHeroImage] = useState(false);
  const [isHeroDragOver, setIsHeroDragOver] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const heroFileInputRef = useRef<HTMLInputElement>(null);

  const handleHeroImageUpload = async (file: File | null | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (JPG, PNG, WebP, GIF, or AVIF).', 'error');
      return;
    }

    setIsUploadingHeroImage(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await uploadContentImageAction(formData);
      if (res.error || !res.url) {
        showToast(res.error || 'Failed to upload hero background image.', 'error');
        return;
      }

      updateContent((p) => ({
        ...p,
        hero: { ...p.hero, backgroundImage: res.url! },
      }));
      showToast('Hero background image uploaded! Click "Publish Changes" to make it live.');
    } catch {
      showToast('Unexpected error uploading hero background image.', 'error');
    } finally {
      setIsUploadingHeroImage(false);
      if (heroFileInputRef.current) {
        heroFileInputRef.current.value = '';
      }
    }
  };

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const updateContent = (updater: (prev: StorefrontContent) => StorefrontContent) => {
    setContent((prev) => updater(prev));
    setIsDirty(true);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const res = await saveStorefrontContentAction(content);
      if (!res.success) {
        showToast(res.error || 'Failed to save storefront content', 'error');
        return;
      }
      if (res.content) {
        setContent(res.content);
      }
      setIsDirty(false);
      showToast('Storefront content published live!');
    } catch {
      showToast('Unexpected error saving storefront content', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = async () => {
    if (
      !confirm(
        'Reset all storefront content sections back to Zakia Beauty Salon defaults? Unsaved changes will be lost.'
      )
    ) {
      return;
    }

    setIsResetting(true);
    try {
      const res = await resetStorefrontContentAction();
      if (!res.success || !res.content) {
        showToast(res.error || 'Failed to reset content', 'error');
        return;
      }
      setContent(res.content);
      setIsDirty(false);
      showToast('Storefront content restored to defaults');
    } finally {
      setIsResetting(false);
    }
  };

  // Circle category helpers
  const addCircleItem = () => {
    const newItem: CircleCategoryItem = {
      id: `circle-${Date.now()}`,
      name: 'New Category',
      href: '/search',
      image:
        'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=400&q=80',
      is_active: true,
    };
    updateContent((prev) => ({
      ...prev,
      circleSection: {
        ...prev.circleSection,
        items: [...prev.circleSection.items, newItem],
      },
    }));
  };

  const moveCircleItem = (index: number, delta: -1 | 1) => {
    updateContent((prev) => {
      const items = [...prev.circleSection.items];
      const target = index + delta;
      if (target < 0 || target >= items.length) return prev;
      [items[index], items[target]] = [items[target], items[index]];
      return { ...prev, circleSection: { ...prev.circleSection, items } };
    });
  };

  // Promo tile helpers
  const addPromoTile = () => {
    const newTile: PromoTileItem = {
      id: `promo-${Date.now()}`,
      title: 'New Storefront Offer',
      description: 'Describe your seasonal promotion or studio package here.',
      ctaLabel: 'Shop Now',
      ctaHref: '/search',
      theme: content.promoSection.items.length % 2 === 0 ? 'red' : 'blue',
      is_active: true,
    };
    updateContent((prev) => ({
      ...prev,
      promoSection: {
        ...prev.promoSection,
        items: [...prev.promoSection.items, newTile],
      },
    }));
  };

  // Editorial story helpers
  const addEditorialStory = () => {
    const newStory: EditorialStoryItem = {
      id: `story-${Date.now()}`,
      headline: 'NEW SEASONAL SPOTLIGHT',
      description:
        'Highlight a curated department, seasonal edit, or salon package alongside four featured photos.',
      primaryCtaLabel: 'Explore Collection',
      primaryCtaHref: '/search',
      imagePosition: content.editorialStories.length % 2 === 0 ? 'left' : 'right',
      images: [
        'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=600&q=80',
      ],
      is_active: true,
    };
    updateContent((prev) => ({
      ...prev,
      editorialStories: [...prev.editorialStories, newStory],
    }));
  };

  // Lookbook tile helper
  const addLookbookItem = () => {
    const newLook: LookbookTileItem = {
      id: `look-${Date.now()}`,
      handle: '@zakiastyle',
      href: '/search',
      image:
        'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80',
      alt: 'Zakia Beauty Salon lookbook photo',
      is_active: true,
    };
    updateContent((prev) => ({
      ...prev,
      lookbook: {
        ...prev.lookbook,
        items: [...prev.lookbook.items, newLook],
      },
    }));
  };

  const tabs: { key: ContentTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { key: 'hero', label: 'Hero & Banners', icon: LayoutTemplate },
    { key: 'circles', label: `Category Circles (${content.circleSection.items.length})`, icon: CircleDot },
    { key: 'promos', label: `Promo Tiles (${content.promoSection.items.length})`, icon: Grid2x2 },
    { key: 'stories', label: `Editorial Stories (${content.editorialStories.length})`, icon: BookOpen },
    { key: 'wow_lookbook', label: 'WOW!, Lookbook & Alerts', icon: Megaphone },
  ];

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl shadow-xl border text-xs font-medium flex items-center gap-2 ${
            toast.type === 'success'
              ? 'bg-zinc-950 text-white border-zinc-800'
              : 'bg-red-50 text-red-800 border-red-200'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          ) : (
            <XCircle className="w-4 h-4 text-red-500" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl font-bold tracking-tight text-zinc-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-zinc-700" />
              <span>Storefront Content Manager</span>
            </h1>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 inline-flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              Live Dynamic CMS
            </span>
            {isDirty && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                Unsaved changes
              </span>
            )}
          </div>
          <p className="text-xs text-zinc-500 mt-0.5">
            Dynamically customize every section of Zakia Beauty Salon&apos;s storefront—hero, category circles, promo tiles, stories, WOW! deals, and lookbook.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-zinc-50 border border-zinc-200 text-zinc-700 text-xs font-medium rounded-lg transition-colors"
          >
            <span>Preview Live</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <button
            type="button"
            onClick={handleReset}
            disabled={isResetting || isSaving}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-zinc-50 border border-zinc-200 text-zinc-700 text-xs font-medium rounded-lg transition-colors cursor-pointer disabled:opacity-50"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${isResetting ? 'animate-spin' : ''}`} />
            <span>Reset Defaults</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors cursor-pointer"
          >
            {isSaving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            <span>{isSaving ? 'Publishing...' : 'Publish Changes'}</span>
          </button>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-zinc-200">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold rounded-t-lg border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? 'border-zinc-950 text-zinc-950 bg-white'
                  : 'border-transparent text-zinc-500 hover:text-zinc-900 hover:bg-white/60'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: HERO & BANNERS */}
      {activeTab === 'hero' && (
        <div className="space-y-6">
          {/* Announcement Bar */}
          <div className="bg-white rounded-xl border border-zinc-200/80 shadow-xs p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <div>
                <h2 className="text-sm font-bold text-zinc-900">Top Red Announcement Bar</h2>
                <p className="text-[11px] text-zinc-500">
                  Displayed at the very top of all storefront pages. Use{' '}
                  <code className="bg-zinc-100 px-1 py-0.5 rounded">{'{threshold}'}</code> to auto-insert the live free shipping threshold.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={content.announcement.enabled}
                  onChange={(e) =>
                    updateContent((p) => ({
                      ...p,
                      announcement: { ...p.announcement, enabled: e.target.checked },
                    }))
                  }
                  className="rounded border-zinc-300"
                />
                <span>Visible</span>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 text-xs">
              <div className="md:col-span-6">
                <label className="block font-semibold text-zinc-700 mb-1">Banner Message</label>
                <input
                  type="text"
                  value={content.announcement.message}
                  onChange={(e) =>
                    updateContent((p) => ({
                      ...p,
                      announcement: { ...p.announcement, message: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-zinc-300 bg-white"
                />
              </div>
              <div className="md:col-span-3">
                <label className="block font-semibold text-zinc-700 mb-1">Link Label</label>
                <input
                  type="text"
                  value={content.announcement.ctaLabel}
                  onChange={(e) =>
                    updateContent((p) => ({
                      ...p,
                      announcement: { ...p.announcement, ctaLabel: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-zinc-300 bg-white"
                />
              </div>
              <div className="md:col-span-3">
                <label className="block font-semibold text-zinc-700 mb-1">Link URL</label>
                <input
                  type="text"
                  value={content.announcement.ctaHref}
                  onChange={(e) =>
                    updateContent((p) => ({
                      ...p,
                      announcement: { ...p.announcement, ctaHref: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-zinc-300 bg-white font-mono"
                />
              </div>
            </div>
          </div>

          {/* Hero Quick Search Strip */}
          <div className="bg-white rounded-xl border border-zinc-200/80 shadow-xs p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <div>
                <h2 className="text-sm font-bold text-zinc-900">Deep-Red Hero Search Strip</h2>
                <p className="text-[11px] text-zinc-500">
                  The bold action bar directly above the hero banner.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={content.heroSearchStrip.enabled}
                  onChange={(e) =>
                    updateContent((p) => ({
                      ...p,
                      heroSearchStrip: { ...p.heroSearchStrip, enabled: e.target.checked },
                    }))
                  }
                />
                <span>Visible</span>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Strip Heading</label>
                <input
                  type="text"
                  value={content.heroSearchStrip.heading}
                  onChange={(e) =>
                    updateContent((p) => ({
                      ...p,
                      heroSearchStrip: { ...p.heroSearchStrip, heading: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-zinc-300 bg-white"
                />
              </div>
              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Search Placeholder</label>
                <input
                  type="text"
                  value={content.heroSearchStrip.placeholder}
                  onChange={(e) =>
                    updateContent((p) => ({
                      ...p,
                      heroSearchStrip: { ...p.heroSearchStrip, placeholder: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-zinc-300 bg-white"
                />
              </div>
              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Right Button Label</label>
                <input
                  type="text"
                  value={content.heroSearchStrip.ctaLabel}
                  onChange={(e) =>
                    updateContent((p) => ({
                      ...p,
                      heroSearchStrip: { ...p.heroSearchStrip, ctaLabel: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-zinc-300 bg-white"
                />
              </div>
              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Right Button URL</label>
                <input
                  type="text"
                  value={content.heroSearchStrip.ctaHref}
                  onChange={(e) =>
                    updateContent((p) => ({
                      ...p,
                      heroSearchStrip: { ...p.heroSearchStrip, ctaHref: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-zinc-300 bg-white font-mono"
                />
              </div>
            </div>
          </div>

          {/* Full-Bleed Editorial Hero */}
          <div className="bg-white rounded-xl border border-zinc-200/80 shadow-xs p-5 space-y-4">
            <div className="border-b border-zinc-100 pb-3">
              <h2 className="text-sm font-bold text-zinc-900">Full-Bleed Hero Banner</h2>
              <p className="text-[11px] text-zinc-500">
                Main hero visual, headline, subtitle, and dual CTA buttons.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
              <div className="lg:col-span-8 space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-zinc-700 mb-1">Red Eyebrow Badge</label>
                    <input
                      type="text"
                      value={content.hero.eyebrow}
                      onChange={(e) =>
                        updateContent((p) => ({
                          ...p,
                          hero: { ...p.hero, eyebrow: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 rounded-lg border border-zinc-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-zinc-700 mb-1">Hero Headline</label>
                    <input
                      type="text"
                      value={content.hero.headline}
                      onChange={(e) =>
                        updateContent((p) => ({
                          ...p,
                          hero: { ...p.hero, headline: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 rounded-lg border border-zinc-300 bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-zinc-700 mb-1">Subtitle</label>
                  <textarea
                    rows={2}
                    value={content.hero.subtitle}
                    onChange={(e) =>
                      updateContent((p) => ({
                        ...p,
                        hero: { ...p.hero, subtitle: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-zinc-300 bg-white"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label className="block font-semibold text-zinc-700">
                      Background Image URL
                    </label>
                    <input
                      ref={heroFileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                      onChange={(e) => handleHeroImageUpload(e.target.files?.[0])}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => heroFileInputRef.current?.click()}
                      disabled={isUploadingHeroImage}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-400 text-white text-[11px] font-semibold transition-colors cursor-pointer"
                    >
                      {isUploadingHeroImage ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                      <span>{isUploadingHeroImage ? 'Uploading...' : 'Upload Image'}</span>
                    </button>
                  </div>

                  <input
                    type="text"
                    value={content.hero.backgroundImage}
                    onChange={(e) =>
                      updateContent((p) => ({
                        ...p,
                        hero: { ...p.hero, backgroundImage: e.target.value },
                      }))
                    }
                    placeholder="https://... or upload an image file"
                    className="w-full px-3 py-2 rounded-lg border border-zinc-300 bg-white font-mono"
                  />

                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsHeroDragOver(true);
                    }}
                    onDragLeave={() => setIsHeroDragOver(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsHeroDragOver(false);
                      handleHeroImageUpload(e.dataTransfer.files?.[0]);
                    }}
                    onClick={() => {
                      if (!isUploadingHeroImage) heroFileInputRef.current?.click();
                    }}
                    className={`rounded-lg border border-dashed px-3 py-2.5 text-center transition-colors cursor-pointer ${
                      isHeroDragOver
                        ? 'border-zinc-900 bg-zinc-100 text-zinc-900'
                        : 'border-zinc-300 bg-zinc-50/70 hover:bg-zinc-100/70 text-zinc-600'
                    }`}
                  >
                    <p className="text-[11px] font-medium flex items-center justify-center gap-1.5">
                      {isUploadingHeroImage ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-zinc-700" />
                          <span>Uploading hero background image...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-3.5 h-3.5 text-zinc-500" />
                          <span>
                            Drag &amp; drop a hero banner image here, or{' '}
                            <span className="underline font-semibold text-zinc-900">
                              browse your device
                            </span>{' '}
                            (JPG, PNG, WebP, AVIF · max 15MB)
                          </span>
                        </>
                      )}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-zinc-700 mb-1">Primary CTA Label</label>
                    <input
                      type="text"
                      value={content.hero.primaryCtaLabel}
                      onChange={(e) =>
                        updateContent((p) => ({
                          ...p,
                          hero: { ...p.hero, primaryCtaLabel: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 rounded-lg border border-zinc-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-zinc-700 mb-1">Primary CTA URL</label>
                    <input
                      type="text"
                      value={content.hero.primaryCtaHref}
                      onChange={(e) =>
                        updateContent((p) => ({
                          ...p,
                          hero: { ...p.hero, primaryCtaHref: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 rounded-lg border border-zinc-300 bg-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-zinc-700 mb-1">Secondary CTA Label</label>
                    <input
                      type="text"
                      value={content.hero.secondaryCtaLabel}
                      onChange={(e) =>
                        updateContent((p) => ({
                          ...p,
                          hero: { ...p.hero, secondaryCtaLabel: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 rounded-lg border border-zinc-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-zinc-700 mb-1">Secondary CTA URL</label>
                    <input
                      type="text"
                      value={content.hero.secondaryCtaHref}
                      onChange={(e) =>
                        updateContent((p) => ({
                          ...p,
                          hero: { ...p.hero, secondaryCtaHref: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 rounded-lg border border-zinc-300 bg-white font-mono"
                    />
                  </div>
                </div>
              </div>

              <div className="lg:col-span-4 space-y-2">
                <span className="block font-semibold text-zinc-700">Live Preview</span>
                <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-zinc-900 border border-zinc-200">
                  {content.hero.backgroundImage && (
                    <Image
                      src={content.hero.backgroundImage}
                      alt="Hero preview"
                      fill
                      sizes="360px"
                      className="object-cover"
                      unoptimized
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent flex flex-col justify-end p-4 text-white">
                    <span className="bg-brand-red-500 text-white text-[9px] font-black uppercase px-2 py-0.5 w-fit mb-1">
                      {content.hero.eyebrow}
                    </span>
                    <p className="font-black text-sm uppercase leading-tight">
                      {content.hero.headline}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CATEGORY CIRCLES */}
      {activeTab === 'circles' && (
        <div className="bg-white rounded-xl border border-zinc-200/80 shadow-xs p-5 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-100 pb-4">
            <div className="flex-1 max-w-md">
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Section Heading
              </label>
              <input
                type="text"
                value={content.circleSection.heading}
                onChange={(e) =>
                  updateContent((p) => ({
                    ...p,
                    circleSection: { ...p.circleSection, heading: e.target.value },
                  }))
                }
                className="w-full text-xs px-3 py-2 rounded-lg border border-zinc-300 bg-white"
              />
            </div>

            <div className="flex items-center gap-4 flex-wrap">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={content.circleSection.enabled}
                  onChange={(e) =>
                    updateContent((p) => ({
                      ...p,
                      circleSection: { ...p.circleSection, enabled: e.target.checked },
                    }))
                  }
                />
                <span>Section Active</span>
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={content.circleSection.showAllDealsCircle}
                  onChange={(e) =>
                    updateContent((p) => ({
                      ...p,
                      circleSection: {
                        ...p.circleSection,
                        showAllDealsCircle: e.target.checked,
                      },
                    }))
                  }
                />
                <span>Show &ldquo;All Deals&rdquo; Circle</span>
              </label>
              <button
                type="button"
                onClick={addCircleItem}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Circle</span>
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {content.circleSection.items.map((item, idx) => (
              <div
                key={item.id}
                className="p-3.5 rounded-xl border border-zinc-200 bg-zinc-50/50 flex flex-col md:flex-row md:items-center gap-3.5 text-xs"
              >
                <div className="relative w-12 h-12 rounded-full overflow-hidden bg-zinc-200 border border-zinc-300 shrink-0">
                  {item.image && (
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="48px"
                      className="object-cover"
                      unoptimized
                    />
                  )}
                </div>

                <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-semibold uppercase text-zinc-500 mb-0.5">
                      Label
                    </label>
                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) =>
                        updateContent((p) => {
                          const items = [...p.circleSection.items];
                          items[idx] = { ...items[idx], name: e.target.value };
                          return { ...p, circleSection: { ...p.circleSection, items } };
                        })
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg border border-zinc-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold uppercase text-zinc-500 mb-0.5">
                      Link URL
                    </label>
                    <input
                      type="text"
                      value={item.href}
                      onChange={(e) =>
                        updateContent((p) => {
                          const items = [...p.circleSection.items];
                          items[idx] = { ...items[idx], href: e.target.value };
                          return { ...p, circleSection: { ...p.circleSection, items } };
                        })
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg border border-zinc-300 bg-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold uppercase text-zinc-500 mb-0.5">
                      Image URL
                    </label>
                    <input
                      type="text"
                      value={item.image}
                      onChange={(e) =>
                        updateContent((p) => {
                          const items = [...p.circleSection.items];
                          items[idx] = { ...items[idx], image: e.target.value };
                          return { ...p, circleSection: { ...p.circleSection, items } };
                        })
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg border border-zinc-300 bg-white font-mono"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => moveCircleItem(idx, -1)}
                    disabled={idx === 0}
                    className="p-1.5 rounded border border-zinc-200 bg-white hover:bg-zinc-100 disabled:opacity-30 cursor-pointer"
                    title="Move up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveCircleItem(idx, 1)}
                    disabled={idx === content.circleSection.items.length - 1}
                    className="p-1.5 rounded border border-zinc-200 bg-white hover:bg-zinc-100 disabled:opacity-30 cursor-pointer"
                    title="Move down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateContent((p) => {
                        const items = [...p.circleSection.items];
                        items[idx] = { ...items[idx], is_active: !items[idx].is_active };
                        return { ...p, circleSection: { ...p.circleSection, items } };
                      })
                    }
                    className={`px-2.5 py-1.5 rounded-lg font-semibold cursor-pointer ${
                      item.is_active
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-zinc-200 text-zinc-600'
                    }`}
                  >
                    {item.is_active ? 'Visible' : 'Hidden'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateContent((p) => ({
                        ...p,
                        circleSection: {
                          ...p.circleSection,
                          items: p.circleSection.items.filter((i) => i.id !== item.id),
                        },
                      }))
                    }
                    className="p-1.5 text-zinc-400 hover:text-red-600 rounded-lg hover:bg-red-50 cursor-pointer"
                    title="Delete circle"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: PROMO TILES (RED & BLUE) */}
      {activeTab === 'promos' && (
        <div className="bg-white rounded-xl border border-zinc-200/80 shadow-xs p-5 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-100 pb-4">
            <div className="flex-1 max-w-md">
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Promo Row Heading
              </label>
              <input
                type="text"
                value={content.promoSection.heading}
                onChange={(e) =>
                  updateContent((p) => ({
                    ...p,
                    promoSection: { ...p.promoSection, heading: e.target.value },
                  }))
                }
                className="w-full text-xs px-3 py-2 rounded-lg border border-zinc-300 bg-white"
              />
            </div>

            <div className="flex items-center gap-4">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={content.promoSection.enabled}
                  onChange={(e) =>
                    updateContent((p) => ({
                      ...p,
                      promoSection: { ...p.promoSection, enabled: e.target.checked },
                    }))
                  }
                />
                <span>Section Active</span>
              </label>
              <button
                type="button"
                onClick={addPromoTile}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Promo Tile</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {content.promoSection.items.map((tile, idx) => (
              <div
                key={tile.id}
                className="rounded-xl border border-zinc-200 overflow-hidden bg-white text-xs flex flex-col"
              >
                <div
                  className={`px-4 py-2.5 text-white font-bold flex items-center justify-between ${
                    tile.theme === 'red' ? 'bg-brand-red-500' : 'bg-brand-blue-600'
                  }`}
                >
                  <span>
                    Tile #{idx + 1} · {tile.theme === 'red' ? 'Brand Red' : 'Brand Blue'}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateContent((p) => {
                          const items = [...p.promoSection.items];
                          items[idx] = {
                            ...items[idx],
                            theme: items[idx].theme === 'red' ? 'blue' : 'red',
                          };
                          return { ...p, promoSection: { ...p.promoSection, items } };
                        })
                      }
                      className="text-[10px] uppercase bg-black/25 hover:bg-black/40 px-2 py-0.5 rounded cursor-pointer"
                    >
                      Switch Color
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateContent((p) => ({
                          ...p,
                          promoSection: {
                            ...p.promoSection,
                            items: p.promoSection.items.filter((i) => i.id !== tile.id),
                          },
                        }))
                      }
                      className="p-1 hover:bg-black/25 rounded cursor-pointer"
                      title="Delete tile"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="p-4 space-y-3">
                  <div>
                    <label className="block font-semibold text-zinc-700 mb-1">
                      Title (supports {'{threshold}'})
                    </label>
                    <input
                      type="text"
                      value={tile.title}
                      onChange={(e) =>
                        updateContent((p) => {
                          const items = [...p.promoSection.items];
                          items[idx] = { ...items[idx], title: e.target.value };
                          return { ...p, promoSection: { ...p.promoSection, items } };
                        })
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-zinc-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-zinc-700 mb-1">Description</label>
                    <textarea
                      rows={2}
                      value={tile.description}
                      onChange={(e) =>
                        updateContent((p) => {
                          const items = [...p.promoSection.items];
                          items[idx] = { ...items[idx], description: e.target.value };
                          return { ...p, promoSection: { ...p.promoSection, items } };
                        })
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-zinc-300 bg-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block font-semibold text-zinc-700 mb-1">CTA Label</label>
                      <input
                        type="text"
                        value={tile.ctaLabel}
                        onChange={(e) =>
                          updateContent((p) => {
                            const items = [...p.promoSection.items];
                            items[idx] = { ...items[idx], ctaLabel: e.target.value };
                            return { ...p, promoSection: { ...p.promoSection, items } };
                          })
                        }
                        className="w-full px-3 py-1.5 rounded-lg border border-zinc-300 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-zinc-700 mb-1">CTA URL</label>
                      <input
                        type="text"
                        value={tile.ctaHref}
                        onChange={(e) =>
                          updateContent((p) => {
                            const items = [...p.promoSection.items];
                            items[idx] = { ...items[idx], ctaHref: e.target.value };
                            return { ...p, promoSection: { ...p.promoSection, items } };
                          })
                        }
                        className="w-full px-3 py-1.5 rounded-lg border border-zinc-300 bg-white font-mono"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: EDITORIAL 2x2 COLLAGE STORIES */}
      {activeTab === 'stories' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-zinc-600">
              Manage the 2x2 photo collage storytelling sections displayed across the homepage.
            </p>
            <button
              type="button"
              onClick={addEditorialStory}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Editorial Story</span>
            </button>
          </div>

          {content.editorialStories.map((story, idx) => (
            <div
              key={story.id}
              className="bg-white rounded-xl border border-zinc-200/80 shadow-xs p-5 space-y-4 text-xs"
            >
              <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="font-bold text-sm text-zinc-900">
                    Story #{idx + 1}: {story.headline}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={story.imagePosition}
                    onChange={(e) =>
                      updateContent((p) => {
                        const stories = [...p.editorialStories];
                        stories[idx] = {
                          ...stories[idx],
                          imagePosition: e.target.value as 'left' | 'right',
                        };
                        return { ...p, editorialStories: stories };
                      })
                    }
                    className="px-2.5 py-1 rounded-lg border border-zinc-300 bg-white font-semibold"
                  >
                    <option value="left">Images Left</option>
                    <option value="right">Images Right</option>
                  </select>

                  <button
                    type="button"
                    onClick={() =>
                      updateContent((p) => {
                        const stories = [...p.editorialStories];
                        stories[idx] = { ...stories[idx], is_active: !stories[idx].is_active };
                        return { ...p, editorialStories: stories };
                      })
                    }
                    className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${
                      story.is_active
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-zinc-200 text-zinc-600'
                    }`}
                  >
                    {story.is_active ? 'Visible' : 'Hidden'}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      updateContent((p) => ({
                        ...p,
                        editorialStories: p.editorialStories.filter((s) => s.id !== story.id),
                      }))
                    }
                    className="p-1.5 text-zinc-400 hover:text-red-600 rounded-lg hover:bg-red-50 cursor-pointer"
                    title="Delete story"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 space-y-3">
                  <div>
                    <label className="block font-semibold text-zinc-700 mb-1">Headline</label>
                    <input
                      type="text"
                      value={story.headline}
                      onChange={(e) =>
                        updateContent((p) => {
                          const stories = [...p.editorialStories];
                          stories[idx] = { ...stories[idx], headline: e.target.value };
                          return { ...p, editorialStories: stories };
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-zinc-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-zinc-700 mb-1">Description</label>
                    <textarea
                      rows={3}
                      value={story.description}
                      onChange={(e) =>
                        updateContent((p) => {
                          const stories = [...p.editorialStories];
                          stories[idx] = { ...stories[idx], description: e.target.value };
                          return { ...p, editorialStories: stories };
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-zinc-300 bg-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-zinc-700 mb-1">Primary CTA Label</label>
                      <input
                        type="text"
                        value={story.primaryCtaLabel}
                        onChange={(e) =>
                          updateContent((p) => {
                            const stories = [...p.editorialStories];
                            stories[idx] = { ...stories[idx], primaryCtaLabel: e.target.value };
                            return { ...p, editorialStories: stories };
                          })
                        }
                        className="w-full px-3 py-1.5 rounded-lg border border-zinc-300 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-zinc-700 mb-1">Primary CTA URL</label>
                      <input
                        type="text"
                        value={story.primaryCtaHref}
                        onChange={(e) =>
                          updateContent((p) => {
                            const stories = [...p.editorialStories];
                            stories[idx] = { ...stories[idx], primaryCtaHref: e.target.value };
                            return { ...p, editorialStories: stories };
                          })
                        }
                        className="w-full px-3 py-1.5 rounded-lg border border-zinc-300 bg-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-zinc-700 mb-1">
                        Secondary CTA Label (optional)
                      </label>
                      <input
                        type="text"
                        value={story.secondaryCtaLabel || ''}
                        onChange={(e) =>
                          updateContent((p) => {
                            const stories = [...p.editorialStories];
                            stories[idx] = { ...stories[idx], secondaryCtaLabel: e.target.value };
                            return { ...p, editorialStories: stories };
                          })
                        }
                        className="w-full px-3 py-1.5 rounded-lg border border-zinc-300 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-zinc-700 mb-1">
                        Secondary CTA URL (optional)
                      </label>
                      <input
                        type="text"
                        value={story.secondaryCtaHref || ''}
                        onChange={(e) =>
                          updateContent((p) => {
                            const stories = [...p.editorialStories];
                            stories[idx] = { ...stories[idx], secondaryCtaHref: e.target.value };
                            return { ...p, editorialStories: stories };
                          })
                        }
                        className="w-full px-3 py-1.5 rounded-lg border border-zinc-300 bg-white font-mono"
                      />
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 space-y-2.5">
                  <span className="block font-semibold text-zinc-700">2x2 Collage Image URLs</span>
                  {[0, 1, 2, 3].map((imgIdx) => (
                    <div key={imgIdx} className="flex items-center gap-2">
                      <div className="relative w-9 h-9 rounded bg-zinc-100 border border-zinc-200 overflow-hidden shrink-0">
                        {story.images[imgIdx] && (
                          <Image
                            src={story.images[imgIdx]}
                            alt={`Collage ${imgIdx + 1}`}
                            fill
                            sizes="36px"
                            className="object-cover"
                            unoptimized
                          />
                        )}
                      </div>
                      <input
                        type="text"
                        value={story.images[imgIdx] || ''}
                        placeholder={`Photo #${imgIdx + 1} URL`}
                        onChange={(e) =>
                          updateContent((p) => {
                            const stories = [...p.editorialStories];
                            const imgs = [...stories[idx].images];
                            imgs[imgIdx] = e.target.value;
                            stories[idx] = { ...stories[idx], images: imgs };
                            return { ...p, editorialStories: stories };
                          })
                        }
                        className="flex-1 px-2.5 py-1.5 rounded-lg border border-zinc-300 bg-white font-mono text-[11px]"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 5: WOW! DEALS, LOOKBOOK, ALERTS & DISCLAIMER */}
      {activeTab === 'wow_lookbook' && (
        <div className="space-y-6 text-xs">
          {/* WOW! Deals Carousel */}
          <div className="bg-white rounded-xl border border-zinc-200/80 shadow-xs p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <h2 className="text-sm font-bold text-zinc-900">
                Red &ldquo;WOW! Deals&rdquo; Carousel &amp; Featured Arrivals
              </h2>
              <div className="flex items-center gap-4">
                <label className="inline-flex items-center gap-2 font-semibold text-zinc-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={content.wowDeals.enabled}
                    onChange={(e) =>
                      updateContent((p) => ({
                        ...p,
                        wowDeals: { ...p.wowDeals, enabled: e.target.checked },
                      }))
                    }
                  />
                  <span>WOW! Carousel</span>
                </label>
                <label className="inline-flex items-center gap-2 font-semibold text-zinc-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={content.featuredArrivals.enabled}
                    onChange={(e) =>
                      updateContent((p) => ({
                        ...p,
                        featuredArrivals: { ...p.featuredArrivals, enabled: e.target.checked },
                      }))
                    }
                  />
                  <span>Featured Grid</span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block font-semibold text-zinc-700 mb-1">WOW! Eyebrow</label>
                <input
                  type="text"
                  value={content.wowDeals.eyebrow}
                  onChange={(e) =>
                    updateContent((p) => ({
                      ...p,
                      wowDeals: { ...p.wowDeals, eyebrow: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-zinc-300 bg-white"
                />
              </div>
              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Carousel Heading</label>
                <input
                  type="text"
                  value={content.wowDeals.heading}
                  onChange={(e) =>
                    updateContent((p) => ({
                      ...p,
                      wowDeals: { ...p.wowDeals, heading: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-zinc-300 bg-white"
                />
              </div>
              <div>
                <label className="block font-semibold text-zinc-700 mb-1">CTA Label</label>
                <input
                  type="text"
                  value={content.wowDeals.ctaLabel}
                  onChange={(e) =>
                    updateContent((p) => ({
                      ...p,
                      wowDeals: { ...p.wowDeals, ctaLabel: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-zinc-300 bg-white"
                />
              </div>
              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Max Products Shown</label>
                <input
                  type="number"
                  min={4}
                  max={24}
                  value={content.wowDeals.maxItems}
                  onChange={(e) =>
                    updateContent((p) => ({
                      ...p,
                      wowDeals: { ...p.wowDeals, maxItems: Number(e.target.value) || 12 },
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-zinc-300 bg-white font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-zinc-100">
              <div>
                <label className="block font-semibold text-zinc-700 mb-1">
                  Featured Arrivals Heading
                </label>
                <input
                  type="text"
                  value={content.featuredArrivals.heading}
                  onChange={(e) =>
                    updateContent((p) => ({
                      ...p,
                      featuredArrivals: { ...p.featuredArrivals, heading: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-zinc-300 bg-white"
                />
              </div>
              <div>
                <label className="block font-semibold text-zinc-700 mb-1">
                  Featured Arrivals Subtitle
                </label>
                <input
                  type="text"
                  value={content.featuredArrivals.subtitle}
                  onChange={(e) =>
                    updateContent((p) => ({
                      ...p,
                      featuredArrivals: { ...p.featuredArrivals, subtitle: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-zinc-300 bg-white"
                />
              </div>
            </div>
          </div>

          {/* Found at Zakia Lookbook */}
          <div className="bg-white rounded-xl border border-zinc-200/80 shadow-xs p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <h2 className="text-sm font-bold text-zinc-900">
                &ldquo;Found at Zakia&rdquo; Community Lookbook Grid
              </h2>
              <div className="flex items-center gap-3">
                <label className="inline-flex items-center gap-2 font-semibold text-zinc-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={content.lookbook.enabled}
                    onChange={(e) =>
                      updateContent((p) => ({
                        ...p,
                        lookbook: { ...p.lookbook, enabled: e.target.checked },
                      }))
                    }
                  />
                  <span>Visible</span>
                </label>
                <button
                  type="button"
                  onClick={addLookbookItem}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-zinc-950 text-white rounded-lg font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Photo</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Heading</label>
                <input
                  type="text"
                  value={content.lookbook.heading}
                  onChange={(e) =>
                    updateContent((p) => ({
                      ...p,
                      lookbook: { ...p.lookbook, heading: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-zinc-300 bg-white"
                />
              </div>
              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Hashtag</label>
                <input
                  type="text"
                  value={content.lookbook.hashtag}
                  onChange={(e) =>
                    updateContent((p) => ({
                      ...p,
                      lookbook: { ...p.lookbook, hashtag: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-zinc-300 bg-white"
                />
              </div>
              <div>
                <label className="block font-semibold text-zinc-700 mb-1">
                  Sticker Center Word
                </label>
                <input
                  type="text"
                  value={content.lookbook.stickerMain}
                  onChange={(e) =>
                    updateContent((p) => ({
                      ...p,
                      lookbook: { ...p.lookbook, stickerMain: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-zinc-300 bg-white"
                />
              </div>
            </div>

            <div className="space-y-2.5">
              {content.lookbook.items.map((item, idx) => (
                <div
                  key={item.id}
                  className="p-3 rounded-lg border border-zinc-200 bg-zinc-50/50 flex flex-col sm:flex-row sm:items-center gap-3"
                >
                  <div className="relative w-11 h-11 rounded overflow-hidden bg-zinc-200 shrink-0">
                    {item.image && (
                      <Image
                        src={item.image}
                        alt={item.handle}
                        fill
                        sizes="44px"
                        className="object-cover"
                        unoptimized
                      />
                    )}
                  </div>
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={item.handle}
                      placeholder="@handle"
                      onChange={(e) =>
                        updateContent((p) => {
                          const items = [...p.lookbook.items];
                          items[idx] = { ...items[idx], handle: e.target.value };
                          return { ...p, lookbook: { ...p.lookbook, items } };
                        })
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-zinc-300 bg-white"
                    />
                    <input
                      type="text"
                      value={item.href}
                      placeholder="/categories/..."
                      onChange={(e) =>
                        updateContent((p) => {
                          const items = [...p.lookbook.items];
                          items[idx] = { ...items[idx], href: e.target.value };
                          return { ...p, lookbook: { ...p.lookbook, items } };
                        })
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-zinc-300 bg-white font-mono"
                    />
                    <input
                      type="text"
                      value={item.image}
                      placeholder="Image URL"
                      onChange={(e) =>
                        updateContent((p) => {
                          const items = [...p.lookbook.items];
                          items[idx] = { ...items[idx], image: e.target.value };
                          return { ...p, lookbook: { ...p.lookbook, items } };
                        })
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-zinc-300 bg-white font-mono"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateContent((p) => ({
                        ...p,
                        lookbook: {
                          ...p.lookbook,
                          items: p.lookbook.items.filter((i) => i.id !== item.id),
                        },
                      }))
                    }
                    className="p-1.5 text-zinc-400 hover:text-red-600 rounded hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Deal Alerts & Disclaimer */}
          <div className="bg-white rounded-xl border border-zinc-200/80 shadow-xs p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <h2 className="text-sm font-bold text-zinc-900">
                Red Deal Alerts Banner &amp; Footer Policy
              </h2>
              <div className="flex items-center gap-4">
                <label className="inline-flex items-center gap-2 font-semibold text-zinc-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={content.dealAlerts.enabled}
                    onChange={(e) =>
                      updateContent((p) => ({
                        ...p,
                        dealAlerts: { ...p.dealAlerts, enabled: e.target.checked },
                      }))
                    }
                  />
                  <span>Deal Alerts</span>
                </label>
                <label className="inline-flex items-center gap-2 font-semibold text-zinc-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={content.disclaimer.enabled}
                    onChange={(e) =>
                      updateContent((p) => ({
                        ...p,
                        disclaimer: { ...p.disclaimer, enabled: e.target.checked },
                      }))
                    }
                  />
                  <span>Disclaimer</span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Banner Headline</label>
                <input
                  type="text"
                  value={content.dealAlerts.headline}
                  onChange={(e) =>
                    updateContent((p) => ({
                      ...p,
                      dealAlerts: { ...p.dealAlerts, headline: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-zinc-300 bg-white"
                />
              </div>
              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Badge &amp; Button</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={content.dealAlerts.badge}
                    onChange={(e) =>
                      updateContent((p) => ({
                        ...p,
                        dealAlerts: { ...p.dealAlerts, badge: e.target.value },
                      }))
                    }
                    className="px-3 py-1.5 rounded-lg border border-zinc-300 bg-white"
                  />
                  <input
                    type="text"
                    value={content.dealAlerts.buttonLabel}
                    onChange={(e) =>
                      updateContent((p) => ({
                        ...p,
                        dealAlerts: { ...p.dealAlerts, buttonLabel: e.target.value },
                      }))
                    }
                    className="px-3 py-1.5 rounded-lg border border-zinc-300 bg-white"
                  />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-zinc-700 mb-1">Deal Alerts Copy</label>
                <textarea
                  rows={2}
                  value={content.dealAlerts.subtitle}
                  onChange={(e) =>
                    updateContent((p) => ({
                      ...p,
                      dealAlerts: { ...p.dealAlerts, subtitle: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-zinc-300 bg-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-zinc-700 mb-1">
                  Pricing Policy Paragraph 1
                </label>
                <textarea
                  rows={2}
                  value={content.disclaimer.paragraph1}
                  onChange={(e) =>
                    updateContent((p) => ({
                      ...p,
                      disclaimer: { ...p.disclaimer, paragraph1: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-zinc-300 bg-white"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
