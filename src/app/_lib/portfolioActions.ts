'use server';

import { revalidatePath } from 'next/cache';

import { adminClient } from '@/app/utils/supabase/adminClient';
import { PORTFOLIO_BUCKET, selectInOrder } from './portfolio';
import { isValidUpload, removeUpload } from './uploads';

type Result = { error?: string };

function refresh() {
  revalidatePath('/portfolio');
  revalidatePath('/admin/portfolio');
}

export async function addPortfolioImage(image: {
  path: string;
  alt: string;
  width: number;
  height: number;
}): Promise<Result> {
  const supabase = await adminClient();

  const alt = image.alt.trim();
  if (!alt) return { error: 'Add a description.' };

  if (!isValidUpload(image))
    return { error: 'That upload was not valid. Please try again.' };

  const { data: images, error: readError } = await selectInOrder(
    supabase,
    'id, position'
  );
  if (readError) return { error: 'Could not save the image.' };

  const { data } = supabase.storage
    .from(PORTFOLIO_BUCKET)
    .getPublicUrl(image.path);

  const { error } = await supabase.from('portfolio_images').insert({
    image_url: data.publicUrl,
    storage_path: image.path,
    alt,
    width: image.width,
    height: image.height,
    position: images.length ? images[0].position - 1 : 1,
  });
  if (error) return { error: 'Could not save the image.' };

  refresh();
  return {};
}

export async function updatePortfolioAlt(
  id: number,
  alt: string
): Promise<Result> {
  const supabase = await adminClient();

  if (!alt.trim()) return { error: 'Add a description.' };

  const { error } = await supabase
    .from('portfolio_images')
    .update({ alt: alt.trim() })
    .eq('id', id);
  if (error) return { error: 'Could not save the description.' };

  refresh();
  return {};
}

export async function movePortfolioImage(
  id: number,
  direction: 'earlier' | 'later'
): Promise<Result> {
  const supabase = await adminClient();
  const failed = { error: 'Could not move the image.' };

  const { data: images, error: readError } = await selectInOrder(
    supabase,
    'id, position'
  );
  if (readError) return failed;

  const from = images.findIndex((image) => image.id === id);
  const to = from + (direction === 'earlier' ? -1 : 1);
  if (from < 0 || to < 0 || to >= images.length) return {};

  const reordered = [...images];
  [reordered[from], reordered[to]] = [reordered[to], reordered[from]];

  // Numbering by place also separates two pieces that ended up with one number
  for (const [index, image] of reordered.entries()) {
    if (image.position === index + 1) continue;
    const { error } = await supabase
      .from('portfolio_images')
      .update({ position: index + 1 })
      .eq('id', image.id);
    if (error) return failed;
  }

  refresh();
  return {};
}

export async function deletePortfolioImage(id: number): Promise<Result> {
  const supabase = await adminClient();

  const { data, error } = await supabase
    .from('portfolio_images')
    .delete()
    .eq('id', id)
    .select('storage_path');
  if (error) return { error: 'Could not delete the image.' };

  const path = data[0]?.storage_path;
  // The piece is already gone from the site, so a leftover file is not an error
  if (path) await removeUpload(supabase, PORTFOLIO_BUCKET, path);

  refresh();
  return {};
}
