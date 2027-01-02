'use client';

import { Button } from 'flowbite-react';

import { deleteEntry } from '@/app/_lib/journalActions';
import { useAction } from '@/app/hooks/useAction';
import { customTheme } from '@/app/styles/themes';

interface DeleteEntryButtonProps {
  id: number;
  title: string;
}

export default function DeleteEntryButton({
  id,
  title,
}: DeleteEntryButtonProps) {
  const { outcome, pending, run } = useAction(
    'Something went wrong. Reload and check the list.'
  );

  return (
    <>
      <Button
        color='alternative'
        theme={customTheme.button}
        size='sm'
        pill
        disabled={pending}
        onClick={() => {
          if (!confirm(`Delete "${title}"? This can't be undone.`)) return;
          run(async () => (await deleteEntry(id)).error ?? '');
        }}
      >
        Delete
      </Button>
      <p
        role='status'
        className='w-full text-sm empty:hidden'
      >
        {outcome}
      </p>
    </>
  );
}
