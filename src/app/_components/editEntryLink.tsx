'use client';

import Link from 'next/link';
import { HiOutlinePencil } from 'react-icons/hi';

import { useIsAdmin } from '@/app/hooks/useIsAdmin';
import { editEntryPath } from '@/app/_lib/links';

interface EditEntryLinkProps {
  id: number;
  title: string;
}

export default function EditEntryLink({ id, title }: EditEntryLinkProps) {
  const show = useIsAdmin();

  if (!show) return null;

  return (
    <Link
      href={editEntryPath(id)}
      aria-label={`Edit ${title}`}
      title='Edit'
      className='absolute top-3 right-3 rounded-md p-2 text-2xl hover:bg-white/20'
    >
      <HiOutlinePencil aria-hidden='true' />
    </Link>
  );
}
