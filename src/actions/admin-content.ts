'use server';

import { revalidatePath } from 'next/cache';
import { getAuthSessionAction } from '@/actions/auth';
import {
  getStorefrontContent,
  saveStorefrontContent,
  resetStorefrontContent,
} from '@/lib/services/content';
import type { StorefrontContent } from '@/types/content';

async function requireContentManager() {
  const session = await getAuthSessionAction();
  if (!session.isAdmin || !session.permissions.can_manage_content) {
    throw new Error('Permission required: Storefront Content Manager.');
  }
  return session;
}

export async function getStorefrontContentAction(): Promise<StorefrontContent> {
  return await getStorefrontContent();
}

export async function saveStorefrontContentAction(
  content: StorefrontContent
): Promise<{ success: boolean; content?: StorefrontContent; error?: string }> {
  try {
    await requireContentManager();
    const saved = await saveStorefrontContent(content);
    revalidatePath('/');
    revalidatePath('/admin/content');
    return { success: true, content: saved };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to save storefront content.',
    };
  }
}

export async function resetStorefrontContentAction(): Promise<{
  success: boolean;
  content?: StorefrontContent;
  error?: string;
}> {
  try {
    await requireContentManager();
    const content = await resetStorefrontContent();
    revalidatePath('/');
    revalidatePath('/admin/content');
    return { success: true, content };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to reset storefront content.',
    };
  }
}
