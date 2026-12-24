'use server';

import fs from 'fs/promises';
import path from 'path';
import { createAdminClient, hasValidAdminKey } from '@/lib/supabase/admin';
import { createClient as createServerClient } from '@/lib/supabase/server';
import { isSupabaseAvailable } from '@/lib/supabase/health';
import { getAuthSessionAction } from '@/actions/auth';

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);

async function saveUploadedImage(
  file: File,
  folder: 'products' | 'content'
): Promise<{ url?: string; error?: string }> {
  // Size limit: 15MB
  if (file.size > 15 * 1024 * 1024) {
    return { error: 'Image exceeds the maximum allowed size of 15MB.' };
  }

  if (file.type && !ALLOWED_IMAGE_TYPES.has(file.type.toLowerCase())) {
    return { error: 'Unsupported image format. Please upload JPG, PNG, WebP, GIF, or AVIF.' };
  }

  const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_').toLowerCase();
  const uniqueId = crypto.randomUUID().slice(0, 8);
  const fileName = `${Date.now()}-${uniqueId}-${sanitizedName}`;

  // 1. Try Supabase Storage if service is online
  const isOnline = await isSupabaseAvailable();
  if (isOnline) {
    try {
      const storageClient = hasValidAdminKey()
        ? createAdminClient()
        : await createServerClient();
      const filePath = `${folder}/${fileName}`;
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      const { data, error } = await storageClient.storage
        .from('product-images')
        .upload(filePath, buffer, {
          contentType: file.type || 'image/jpeg',
          cacheControl: '3600',
          upsert: false,
        });

      if (!error && data?.path) {
        const { data: publicData } = storageClient.storage
          .from('product-images')
          .getPublicUrl(data.path);
        return { url: publicData.publicUrl };
      }
    } catch (err) {
      console.warn('Supabase storage upload failed, saving to local file system:', err);
    }
  }

  // 2. Local File System Fallback (public/uploads/<folder>)
  const uploadDir = path.join(process.cwd(), 'public', 'uploads', folder);
  await fs.mkdir(uploadDir, { recursive: true });

  const localFilePath = path.join(uploadDir, fileName);
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  await fs.writeFile(localFilePath, buffer);

  return { url: `/uploads/${folder}/${fileName}` };
}

/**
 * Server action to upload a product image file.
 */
export async function uploadProductImageAction(
  formData: FormData
): Promise<{ url?: string; error?: string }> {
  try {
    const file = formData.get('file') as File | null;
    if (!file) {
      return { error: 'No file was provided for upload.' };
    }

    return await saveUploadedImage(file, 'products');
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Image upload failed';
    return { error: msg };
  }
}

/**
 * Server action to upload storefront CMS content images (e.g. hero banner background).
 */
export async function uploadContentImageAction(
  formData: FormData
): Promise<{ url?: string; error?: string }> {
  try {
    const session = await getAuthSessionAction();
    if (!session.isAdmin || !session.permissions.can_manage_content) {
      return { error: 'Permission required: Storefront Content Manager.' };
    }

    const file = formData.get('file') as File | null;
    if (!file) {
      return { error: 'No file was provided for upload.' };
    }

    return await saveUploadedImage(file, 'content');
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Image upload failed';
    return { error: msg };
  }
}
