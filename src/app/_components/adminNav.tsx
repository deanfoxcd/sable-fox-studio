'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import LogOutButton from './logOutButton';

export default function AdminNav() {
  const pathname = usePathname();

  const isHome = pathname === '/admin';

  return (
    <nav
      className={`text-white mx-auto mt-8 mb-4 flex w-full max-w-2xl items-center gap-4 px-4 ${isHome ? 'justify-center' : 'justify-between'}`}
    >
      {!isHome && (
        <Link
          href='/admin'
          className='underline text-lg'
        >
          Back to studio admin
        </Link>
      )}
      <LogOutButton />
    </nav>
  );
}
