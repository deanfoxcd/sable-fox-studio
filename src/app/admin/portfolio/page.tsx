import type { Metadata } from 'next';

import PortfolioManager from '@/app/_components/portfolioManager';
import { getPortfolioImages } from '@/app/_lib/portfolio';
import { requireAdmin } from '@/app/utils/supabase/admin';
import { createClient } from '@/app/utils/supabase/server';

export const metadata: Metadata = { title: 'Manage portfolio' };

export default async function AdminPortfolioPage() {
  const supabase = await createClient();
  await requireAdmin(supabase);
  const images = await getPortfolioImages(supabase);

  return (
    <div className='text-white mx-auto w-full max-w-2xl p-4'>
      <h2 className='text-xl font-bold mb-4'>PORTFOLIO</h2>

      <PortfolioManager images={images} />
    </div>
  );
}
