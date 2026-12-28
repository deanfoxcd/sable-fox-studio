import type { Metadata } from 'next';

import { requireAdmin } from '../../utils/supabase/admin';
import { createClient } from '../../utils/supabase/server';

export const metadata: Metadata = { title: 'Manage journal' };

export default async function AdminJournalPage() {
  const supabase = await createClient();
  await requireAdmin(supabase);

  return (
    <div className='text-white mx-auto w-full max-w-2xl p-4'>
      <h2 className='text-xl font-bold mb-4'>JOURNAL</h2>
      <p className='text-lg'>Writing journal entries is coming soon.</p>
    </div>
  );
}
