'use client';

import { usePathname } from 'next/navigation';

import FloatingCart from './floatingCart';

export default function FloatingCartWrapper() {
  const pathname = usePathname();

  if (pathname === '/cart' || pathname.startsWith('/admin')) {
    return null;
  }

  return <FloatingCart />;
}
