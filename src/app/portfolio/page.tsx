import { createClient } from '@supabase/supabase-js';

import PortfolioGallery from '@/app/_components/portfolioGallery';
import { getPortfolioImages } from '@/app/_lib/portfolio';

// Admin changes refresh the page at once. This catches edits made elsewhere.
export const revalidate = 3600;

export default async function Portfolio() {
  // No cookies, so the page can be built once and served to everyone
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_KEY!
  );
  const images = await getPortfolioImages(supabase);

  return (
    <div className='min-h-screen m-4 sm:m-6 md:m-10'>
      <PortfolioGallery images={images} />
    </div>
  );
}
