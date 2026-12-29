'use client';

import Image, { type StaticImageData } from 'next/image';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

// Imported, not linked by path, so Next.js makes a blurred preview of each
import home from '../../../public/images/homepage-bg.jpg';
import shop from '../../../public/images/admin-bg.jpeg';
import product from '../../../public/images/product-page copy.jpg';
import portfolio from '../../../public/images/portfolio.jpeg';
import commissions from '../../../public/images/commissions-bg.jpeg';
import journal from '../../../public/images/journal.jpg';
import inquire from '../../../public/images/inquire.jpeg';
import black from '../../../public/images/black.jpg';

const backgroundMap: Record<string, StaticImageData> = {
  '/': home,
  '/shop': shop,
  '/shop/*': product,
  '/portfolio': portfolio,
  '/commissions': commissions,
  '/journal': journal,
  '/journal/*': journal,
  '/about': home,
  '/inquire': inquire,
  '/cart': black,
  '/login': commissions,
  '/admin': black,
  '/admin/journal': black,
  '/admin/products': black,
  '/admin/products/*': black,
  '/admin/edit-product/*': black,
  '/admin/journal/*': black,
  '/admin/portfolio': black,
};

// The pictures behind the menu pages, fetched ahead so that opening one of
// those pages for the first time doesn't show a dark flash
const menuBackgrounds = [home, shop, portfolio, journal, inquire];

// A tall screen crops the sides, so it needs more than the screen width. The
// same for both kinds of picture, so the one fetched ahead is the one shown
const sizes = 'max(100vw, 135vh)';

export default function BackgroundImage() {
  // Set once, after the first page's own picture, so that one isn't held up
  const [preload, setPreload] = useState(false);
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
  if (!bg) bg = black;

  return (
    <div
      // Dark, so the moment before a new picture appears isn't a white flash
      className='fixed inset-0 -z-10 bg-neutral-900'
      aria-hidden='true'
    >
      <Image
        // A new element per picture: a reused one keeps showing the old
        // picture until the new one has downloaded
        key={bg.src}
        src={bg}
        placeholder='blur'
        alt=''
        fill
        priority
        sizes={sizes}
        className='object-cover'
        draggable={false}
        onLoad={() => setPreload(true)}
      />
      {preload &&
        menuBackgrounds
          .filter((other) => other.src !== bg.src)
          .map((other) => (
            <Image
              key={other.src}
              src={other}
              alt=''
              fill
              loading='eager'
              fetchPriority='low'
              sizes={sizes}
              className='invisible'
            />
          ))}
    </div>
  );
}
