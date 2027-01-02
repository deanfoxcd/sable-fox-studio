'use client';

import dynamic from 'next/dynamic';

import type { PortfolioImage } from '@/app/types';

// The masonry layout measures the window, so it only runs in the browser
const Masonary = dynamic(() => import('./masonary'), { ssr: false });

export default function PortfolioGallery({
  images,
}: {
  images: PortfolioImage[];
}) {
  return <Masonary images={images} />;
}
