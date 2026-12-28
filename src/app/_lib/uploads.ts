import type { SupabaseClient } from '@supabase/supabase-js';

import { resizeImage } from './resizeImage';

export type Upload = { path: string; width: number; height: number };

// The names uploadPhoto generates
const UPLOAD_PATH = /^[0-9a-f-]{36}\.jpg$/;

// Server actions are public endpoints, so what they are told gets checked
export function isValidUpload({ path, width, height }: Upload) {
  const isSize = (n: number) => Number.isInteger(n) && n > 0;
  return UPLOAD_PATH.test(path) && isSize(width) && isSize(height);
}

// Runs in the browser, straight to storage: Vercel rejects requests to the site
// over 4.5 MB
export async function uploadPhoto(
  supabase: SupabaseClient,
  bucket: string,
  file: File
): Promise<Upload | { error: string }> {
  const resized = await resizeImage(file).catch(() => null);
  if (!resized)
    return { error: 'That file could not be read. Try a JPEG or PNG.' };

  const { blob, width, height } = resized;
  const path = `${crypto.randomUUID()}.jpg`;
  const { error } = await supabase.storage
    .from(bucket)
    .upload(path, blob, { contentType: 'image/jpeg' });
  if (error) return { error: 'The upload failed. Please try again.' };

  return { path, width, height };
}

export async function removeUpload(
  supabase: SupabaseClient,
  bucket: string,
  path: string
) {
  await supabase.storage.from(bucket).remove([path]);
}
