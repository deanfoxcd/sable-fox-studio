'use client';

import { Button } from 'flowbite-react';
import Link from 'next/link';
import { useActionState, useState } from 'react';

import { sendResetEmail } from '../_lib/passwordActions';
import type { ResetResult } from '../_lib/passwordReset';
import { inputStyle } from '../styles/formStyles';
import { customTheme } from '../styles/themes';

const resultMessages: Record<ResetResult, string> = {
  sent: 'If that address has an account, a reset link is on its way. Open it in this browser.',
  'missing-email': 'Please enter your email address.',
  failed: 'Sorry, we could not send the email. Please try again in a while.',
};

export default function ForgotPasswordForm() {
  // Controlled, so the form reset after an action keeps what was typed
  const [email, setEmail] = useState('');
  const [result, formAction, pending] = useActionState(
    async (_previous: ResetResult | null, formData: FormData) => {
      try {
        return await sendResetEmail(null, formData);
      } catch {
        // The request itself failed, e.g. the visitor is offline
        return 'failed';
      }
    },
    null
  );

  return (
    <form
      action={formAction}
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
        {result && resultMessages[result]}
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
