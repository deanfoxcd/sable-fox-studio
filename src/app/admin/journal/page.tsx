import type { Metadata } from 'next';
import Link from 'next/link';

import DeleteEntryButton from '@/app/_components/deleteEntryButton';
import { formatDate, getAllEntries } from '@/app/_lib/journal';
import { editEntryPath } from '@/app/_lib/links';
import { adminClient } from '@/app/utils/supabase/adminClient';

export const metadata: Metadata = { title: 'Manage journal' };

export default async function AdminJournalPage() {
  const supabase = await adminClient();
  const entries = await getAllEntries(supabase);

  return (
    <div className='text-white mx-auto w-full max-w-2xl p-4'>
      <h2 className='text-xl font-bold mb-4'>JOURNAL</h2>

      <Link
        href='/admin/journal/new'
        className='mb-6 block rounded-lg border border-white/40 bg-black/40 p-4 text-center text-xl hover:bg-white/10'
      >
        Write a new entry
      </Link>

      <ul className='space-y-3'>
        {entries.map(({ id, title, published_at }) => (
          <li
            key={id}
            className='flex flex-wrap items-center gap-3 rounded-lg bg-black/60 p-3'
          >
            <div className='min-w-0 flex-1'>
              <p className='text-lg break-words'>{title}</p>
              <p className='text-sm text-gray-300'>
                {published_at
                  ? `Published ${formatDate(published_at)}`
                  : 'Draft'}
              </p>
            </div>
            <Link
              href={editEntryPath(id)}
              className='underline'
            >
              Edit
            </Link>
            <DeleteEntryButton
              id={id}
              title={title}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
