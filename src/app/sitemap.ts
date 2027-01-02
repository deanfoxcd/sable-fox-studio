import type { MetadataRoute } from 'next';

import { siteUrl } from '@/app/_lib/site';

// Store pages join this list when the shop launches
export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', '/portfolio', '/journal', '/about', '/inquire'].map((route) => ({
    url: new URL(route, siteUrl).href,
  }));
}
