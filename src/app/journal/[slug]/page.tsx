import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';

import EditEntryLink from '@/app/_components/editEntryLink';
import {
  EntryDate,
  EntryPicture,
  EntryText,
} from '@/app/_components/entryParts';
import {
  getPublishedEntry,
  journalImageUrl,
  publicClient,
} from '@/app/_lib/journal';

export const revalidate = 3600;

// Pages are built on their first visit, then kept like the list is
export function generateStaticParams() {
  return [];
}

// Read once for both the page and its link preview. Drafts are never returned.
const findEntry = cache((slug: string) =>
  getPublishedEntry(publicClient(), slug)
);

interface JournalEntryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: JournalEntryPageProps): Promise<Metadata> {
  const entry = await findEntry((await params).slug);
  if (!entry) return {};

  return {
    title: entry.title,
    openGraph: {
      title: entry.title,
      images: [journalImageUrl(publicClient(), entry.image_path)],
    },
  };
}

export default async function JournalEntryPage({
  params,
}: JournalEntryPageProps) {
  const entry = await findEntry((await params).slug);
  if (!entry) notFound();

  return (
    <article className='min-h-screen text-white mx-auto w-full max-w-2xl p-4'>
      <div className='relative rounded-lg bg-black/75 p-4'>
        <EditEntryLink
          id={entry.id}
          title={entry.title}
        />
        <h1 className='pr-12 text-3xl font-bold break-words'>{entry.title}</h1>
        <EntryDate entry={entry} />
        <EntryPicture
          entry={entry}
          priority
        />
        <div className='journal-content'>
          <EntryText entry={entry} />
        </div>
        <Link
          href='/journal'
          className='mt-4 inline-block underline'
        >
          All entries
        </Link>
      </div>
    </article>
  );
}
