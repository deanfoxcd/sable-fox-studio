'use client';

import { Button } from 'flowbite-react';

import { logOut } from '@/app/_lib/authActions';
import { useAction } from '@/app/hooks/useAction';
import { customTheme } from '@/app/styles/themes';

export default function LogOutButton() {
  const { outcome, pending, run } = useAction<'failed'>('failed');

  return (
    <form action={() => run(logOut)}>
      <Button
        color='alternative'
        theme={customTheme.button}
        pill
        disabled={pending}
        type='submit'
      >
        Log Out
      </Button>
      <p role='status'>
        {outcome && 'Sorry, we could not sign you out. Please try again.'}
      </p>
    </form>
  );
}
