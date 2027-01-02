import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import JournalEditor from '@/app/_components/journalEditor';
import { getEntry } from '@/app/_lib/journal';
import { adminClient } from '@/app/utils/supabase/adminClient';

export const metadata: Metadata = { title: 'Edit journal entry' };

interface EditEntryPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditEntryPage({ params }: EditEntryPageProps) {
  const supabase = await adminClient();
  const entry = await getEntry(supabase, (await params).id);
  if (!entry) notFound();

  return (
    <div className='text-white mx-auto w-full max-w-2xl p-4'>
      <h2 className='text-xl font-bold mb-4'>EDIT ENTRY</h2>
      <JournalEditor entry={entry} />
    </div>
  );
}
