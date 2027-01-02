'use client';

import { Button } from 'flowbite-react';
import { useState, useTransition } from 'react';

import { deleteEntry } from '@/app/_lib/journalActions';
import { customTheme } from '@/app/styles/themes';

interface DeleteEntryButtonProps {
  id: number;
  title: string;
}

export default function DeleteEntryButton({
  id,
  title,
}: DeleteEntryButtonProps) {
  const [message, setMessage] = useState('');
  const [isPending, startTransition] = useTransition();

  return (
    <>
      <Button
        color='alternative'
        theme={customTheme.button}
        size='sm'
        pill
        disabled={isPending}
        onClick={() => {
          if (!confirm(`Delete "${title}"? This can't be undone.`)) return;
          setMessage('');
          startTransition(async () => {
            try {
              const { error } = await deleteEntry(id);
              setMessage(error ?? '');
            } catch {
              setMessage('Something went wrong. Reload and check the list.');
            }
          });
        }}
      >
        Delete
      </Button>
      <p
        role='status'
        className='w-full text-sm empty:hidden'
      >
        {message}
      </p>
    </>
  );
}
