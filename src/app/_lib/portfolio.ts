import type { SupabaseClient } from '@supabase/supabase-js';

import type { PortfolioImage } from '@/app/types';

export const PORTFOLIO_BUCKET = 'portfolio';

// Reordering relies on the admin list and the server agreeing on this order
export function selectInOrder<Columns extends string>(
  supabase: SupabaseClient,
  columns: Columns
) {
  return supabase
    .from('portfolio_images')
    .select(columns)
    .order('position')
    .order('id');
}

export async function getPortfolioImages(supabase: SupabaseClient) {
  const { data, error } = await selectInOrder(
    supabase,
    'id, image_url, alt, width, height'
  );

  // Throwing keeps the last good page up rather than caching an empty one
  if (error) throw new Error(error.message);

  return data as PortfolioImage[];
}
