'use client';

import { Button } from 'flowbite-react';
import Link from 'next/link';
import { useState } from 'react';

import { sendResetEmail } from '@/app/_lib/passwordActions';
import type { ResetResult } from '@/app/_lib/passwordReset';
import { useAction } from '@/app/hooks/useAction';
import { inputStyle } from '@/app/styles/formStyles';
import { customTheme } from '@/app/styles/themes';

const resultMessages: Record<ResetResult, string> = {
  sent: 'If that address has an account, a reset link is on its way. Open it in this browser.',
  'missing-email': 'Please enter your email address.',
  failed: 'Sorry, we could not send the email. Please try again in a while.',
};

export default function ForgotPasswordForm() {
  // Controlled, so the form reset after an action keeps what was typed
  const [email, setEmail] = useState('');
  const { outcome, pending, run } = useAction<ResetResult>('failed');

  return (
    <form
      action={(formData) => run(() => sendResetEmail(formData))}
      className='space-y-4 md:space-y-6'
    >
      <div>
        <label
          htmlFor='email'
          className='block mb-2 text-xl font-medium'
        >
          Email
        </label>
        <input
          type='email'
          name='email'
          id='email'
          autoComplete='email'
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder='Email Address'
          className={[inputStyle, 'w-full'].join(' ')}
        />
      </div>
      <Button
        theme={customTheme.button}
        color='alternative'
        pill
        className='w-full'
        disabled={pending}
        type='submit'
      >
        Send reset link
      </Button>
      <p
        role='status'
        className='text-lg'
      >
        {outcome && resultMessages[outcome]}
      </p>
      <Link
        href='/login'
        className='text-sm font-medium hover:underline'
      >
        Back to sign in
      </Link>
    </form>
  );
}
