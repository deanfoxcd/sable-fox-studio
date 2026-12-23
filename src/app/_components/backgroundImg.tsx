'use client';

import Image from 'next/image';
import { usePathname } from 'next/navigation';

const backgroundMap: Record<string, string> = {
  '/': '/images/homepage-bg.jpg',
  '/shop': '/images/admin-bg.jpeg',
  '/shop/*': '/images/product-page copy.jpg',
  '/portfolio': '/images/portfolio.jpeg',
  '/commissions': '/images/commissions-bg.jpeg',
  '/journal': '/images/journal.jpg',
  '/about': '/images/homepage-bg.jpg',
  '/inquire': '/images/inquire.jpeg',
  '/cart': '/images/black.jpg',
  '/login': '/images/commissions-bg.jpeg',
  '/admin/products': '/images/black.jpg',
  '/admin/products/*': '/images/black.jpg',
  '/admin/edit-product/*': '/images/black.jpg',
  '/admin/journal/add-entry': '/images/black.jpg',
};

export default function BackgroundImage() {
  const pathname = usePathname();
  let bg = backgroundMap[pathname];
  if (!bg) {
    for (const key of Object.keys(backgroundMap)) {
      if (key.endsWith('*')) {
        const base = key.slice(0, -1);
        if (pathname.startsWith(base)) {
          bg = backgroundMap[key];
          break;
        }
      }
    }
  }
  if (!bg) bg = '/images/black.jpg';

  return (
    <div
      className='fixed inset-0 -z-10'
      aria-hidden='true'
    >
      <Image
        src={bg}
        alt=''
        fill
        priority
        // A tall screen crops the sides, so it needs more than the screen width
        sizes='max(100vw, 135vh)'
        className='object-cover'
        draggable={false}
      />
    </div>
  );
}
