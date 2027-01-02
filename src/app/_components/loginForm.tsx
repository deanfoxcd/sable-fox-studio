'use client';

import { Button } from 'flowbite-react';
import Link from 'next/link';
import { useActionState, useState } from 'react';

import { login, type LoginResult } from '@/app/_lib/authActions';
import { orFailed } from '@/app/_lib/orFailed';
import { inputStyle } from '@/app/styles/formStyles';
import { customTheme } from '@/app/styles/themes';

const resultMessages: Record<LoginResult, string> = {
  'invalid-credentials': 'Wrong email or password.',
  'too-many-attempts': 'Too many attempts. Please wait a few minutes.',
  failed: 'Sorry, we could not sign you in. Please try again.',
};

export default function LoginForm() {
  // Controlled, so the form reset after an action keeps the email
  const [email, setEmail] = useState('');
  const [result, formAction, pending] = useActionState(
    async (_previous: LoginResult | null, formData: FormData) =>
      orFailed(() => login(null, formData)),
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
          className='block mb-2 text-xl font-medium text-white'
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
          className={[inputStyle, 'w-full'].join(' ')}
          placeholder='Email Address'
        />
      </div>
      <div>
        <label
          htmlFor='password'
          className='block mb-2 text-xl font-medium text-white'
        >
          Password
        </label>
        <input
          type='password'
          name='password'
          id='password'
          autoComplete='current-password'
          required
          placeholder='Password'
          className={[inputStyle, 'w-full'].join(' ')}
        />
      </div>
      <div className='flex items-center justify-between'>
        <Link
          href='/forgot-password'
          className='text-sm font-medium hover:underline text-white'
        >
          Forgot password?
        </Link>
      </div>
      <Button
        theme={customTheme.button}
        color='alternative'
        pill
        className='w-full !text-llg'
        disabled={pending}
        type='submit'
      >
        Sign In
      </Button>
      <p
        role='status'
        className='text-lg text-white'
      >
        {result && resultMessages[result]}
      </p>
    </form>
  );
}
