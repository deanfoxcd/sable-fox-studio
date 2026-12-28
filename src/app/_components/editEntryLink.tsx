'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { HiOutlinePencil } from 'react-icons/hi';

import { editEntryPath } from '../_lib/links';
import { isAdmin } from '../utils/supabase/admin';
import { supabase } from '../utils/supabase/client';

// Asked in the browser, so the public page can still be built once for everyone.
// This only decides what to show: the edit page does its own check.
export default function EditEntryLink({
  id,
  title,
}: {
  id: number;
  title: string;
}) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) =>
      setShow(isAdmin(session?.user ?? null))
    );
    return () => subscription.unsubscribe();
  }, []);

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
