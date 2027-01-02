'use client';

import { Button } from 'flowbite-react';
import { useActionState } from 'react';

import { logOut } from '@/app/_lib/authActions';
import { orFailed } from '@/app/_lib/orFailed';
import { customTheme } from '@/app/styles/themes';

const LogOutButton: React.FC = function () {
  const [result, formAction, pending] = useActionState(
    async () => orFailed(() => logOut()),
    null
  );

  return (
    <form action={formAction}>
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
        {result && 'Sorry, we could not sign you out. Please try again.'}
      </p>
    </form>
  );
};

export default LogOutButton;
