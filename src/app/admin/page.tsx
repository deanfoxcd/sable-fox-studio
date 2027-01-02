import type { Metadata } from 'next';
import Link from 'next/link';

import { adminClient } from '@/app/utils/supabase/adminClient';

export const metadata: Metadata = { title: 'Studio admin' };

const tasks = [
  { href: '/admin/portfolio', label: 'Portfolio' },
  { href: '/admin/journal', label: 'Journal' },
  { href: '/admin/products', label: 'Products' },
];

export default async function AdminPage() {
  await adminClient();

  return (
    <div className='text-white mx-auto w-full max-w-md p-4'>
      <h2 className='text-2xl font-bold mb-6 text-center'>STUDIO ADMIN</h2>

      <ul className='space-y-4'>
        {tasks.map(({ href, label }) => (
          <li key={href}>
            <Link
              href={href}
              className='block rounded-lg border border-white/40 bg-black/40 p-5 text-center text-2xl hover:bg-white/10'
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
