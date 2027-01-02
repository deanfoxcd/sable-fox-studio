'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

interface EntryPreviewProps {
  href: string;
  title: string;
  children: React.ReactNode;
}

// As much of an entry as fits, with a way to the rest when there is more.
// Beside a picture it takes the picture's height, otherwise about ten lines.
export default function EntryPreview({
  href,
  title,
  children,
}: EntryPreviewProps) {
  const box = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const [clipped, setClipped] = useState(false);

  useEffect(() => {
    // Held here because the refs are emptied on leaving the page, and a last
    // size change can still be reported after that
    const element = box.current!;
    // Watches the text too: fonts arriving late change its height
    const observer = new ResizeObserver(() => {
      setClipped(element.scrollHeight > element.clientHeight + 1);
    });
    observer.observe(element);
    observer.observe(text.current!);
    return () => observer.disconnect();
  }, []);

  return (
    // Taken out of the flow beside a picture, so long text cannot make the
    // entry taller than the picture does
    <div className='flex flex-col items-start sm:absolute sm:inset-0'>
      <div
        ref={box}
        className={`journal-content max-h-[15em] w-full overflow-hidden sm:max-h-none sm:min-h-0 sm:flex-1 ${
          clipped
            ? '[mask-image:linear-gradient(black_calc(100%_-_3em),transparent)]'
            : ''
        }`}
      >
        <div ref={text}>{children}</div>
      </div>
      {clipped && (
        <Link
          href={href}
          // Several entries each have one, so say which this is
          aria-label={`See more of ${title}`}
          className='mt-2 shrink-0 text-lg underline'
        >
          See more
        </Link>
      )}
    </div>
  );
}
