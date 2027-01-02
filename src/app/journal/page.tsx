import type { Metadata } from 'next';
import Link from 'next/link';

import EditEntryLink from '@/app/_components/editEntryLink';
import {
  EntryDate,
  EntryPicture,
  EntryText,
} from '@/app/_components/entryParts';
import EntryPreview from '@/app/_components/entryPreview';
import { getPublishedEntries, publicClient } from '@/app/_lib/journal';
import { journalPath } from '@/app/_lib/links';

export const metadata: Metadata = {
  title: 'Journal',
  description: 'Notes from the studio of Isabelle Fox.',
};

// Admin changes refresh the page at once. This catches edits made elsewhere.
export const revalidate = 3600;

export default async function Journal() {
  const entries = await getPublishedEntries(publicClient());

  return (
    <div className='min-h-screen text-white mx-auto w-full max-w-2xl space-y-6 p-4'>
      <h1 className='sr-only'>Journal</h1>

      {entries.length === 0 && (
        <p className='rounded-lg bg-black/60 p-4 text-center text-xl'>
          No journal entries yet.
        </p>
      )}

      {entries.map((entry, i) => (
        <article
          key={entry.id}
          className='relative rounded-lg bg-black/75 p-4'
        >
          <EditEntryLink
            id={entry.id}
            title={entry.title}
          />
          <h2 className='pr-12 text-3xl font-bold break-words'>
            <Link
              href={journalPath(entry.slug)}
              className='hover:underline'
            >
              {entry.title}
            </Link>
          </h2>
          <EntryDate entry={entry} />
          {/* Side by side where there is room, so each entry stays short */}
          <div className='mt-4 flex flex-col gap-4 sm:flex-row'>
            <EntryPicture
              entry={entry}
              priority={i === 0}
              beside
            />
            {/* The minimum gives a wide, short picture a fair amount of text */}
            <div className='min-w-0 flex-1 sm:relative sm:min-h-64'>
              <EntryPreview
                href={journalPath(entry.slug)}
                title={entry.title}
              >
                <EntryText entry={entry} />
              </EntryPreview>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
