import { renderToReactElement } from '@tiptap/static-renderer/pm/react';
import Image from 'next/image';

import { formatDate, journalImageUrl, publicClient } from '@/app/_lib/journal';
import { journalExtensions } from '@/app/_lib/journalExtensions';
import type { PublishedEntry } from '@/app/types';

interface EntryDateProps {
  entry: PublishedEntry;
}

export function EntryDate({ entry }: EntryDateProps) {
  return (
    <time
      dateTime={entry.published_at}
      className='block text-gray-300'
    >
      {formatDate(entry.published_at)}
    </time>
  );
}

interface EntryPictureProps {
  entry: PublishedEntry;
  priority?: boolean;
  // Smaller, to sit next to the text in the list
  beside?: boolean;
}

export function EntryPicture({ entry, priority, beside }: EntryPictureProps) {
  return (
    <Image
      src={journalImageUrl(publicClient(), entry.image_path)}
      alt={entry.image_alt}
      width={entry.image_width}
      height={entry.image_height}
      priority={priority}
      sizes={
        beside
          ? '(max-width: 640px) 100vw, 300px'
          : '(max-width: 672px) 100vw, 672px'
      }
      className={
        beside
          ? 'mx-auto h-auto max-h-64 w-auto max-w-full shrink-0 rounded-lg sm:mx-0 sm:max-h-96 sm:w-2/5 sm:self-start sm:object-contain sm:object-top'
          : 'mx-auto my-4 h-auto max-h-[70vh] w-auto max-w-full rounded-lg'
      }
    />
  );
}

interface EntryTextProps {
  entry: PublishedEntry;
}

// Renders on the server from the saved document, without any raw HTML
export function EntryText({ entry }: EntryTextProps) {
  return renderToReactElement({
    extensions: journalExtensions,
    content: entry.content,
  });
}
