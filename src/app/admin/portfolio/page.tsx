import type { Metadata } from 'next';

import PortfolioManager from '@/app/_components/portfolioManager';
import { getPortfolioImages } from '@/app/_lib/portfolio';
import { adminClient } from '@/app/utils/supabase/adminClient';

export const metadata: Metadata = { title: 'Manage portfolio' };

export default async function AdminPortfolioPage() {
  const supabase = await adminClient();
  const images = await getPortfolioImages(supabase);

  return (
    <div className='text-white mx-auto w-full max-w-2xl p-4'>
      <h2 className='text-xl font-bold mb-4'>PORTFOLIO</h2>

      <PortfolioManager images={images} />
    </div>
  );
}
