import type { Metadata } from 'next';

import JournalEditor from '../../../_components/journalEditor';
import { adminClient } from '../../../utils/supabase/adminClient';

export const metadata: Metadata = { title: 'New journal entry' };

export default async function NewEntryPage() {
  await adminClient();

  return (
    <div className='text-white mx-auto w-full max-w-2xl p-4'>
      <h2 className='text-xl font-bold mb-4'>NEW ENTRY</h2>
      <JournalEditor />
    </div>
  );
}
