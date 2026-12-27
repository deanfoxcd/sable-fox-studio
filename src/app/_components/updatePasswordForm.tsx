'use client';

import { Button } from 'flowbite-react';
import Link from 'next/link';
import { useActionState, useState } from 'react';

import { updatePassword } from '../_lib/passwordActions';
import {
  MIN_PASSWORD_LENGTH,
  type PasswordResult,
} from '../_lib/passwordReset';
import { inputStyle } from '../styles/formStyles';
import { customTheme } from '../styles/themes';

const resultMessages: Record<Exclude<PasswordResult, 'updated'>, string> = {
  'too-short': `Use at least ${MIN_PASSWORD_LENGTH} characters.`,
  mismatch: 'The two passwords do not match.',
  expired: 'Your reset session has ended. Request a new link.',
  'same-password': 'Choose a password you have not been using.',
  'weak-password': 'That password is too easy to guess. Try another.',
  failed: 'Sorry, we could not save your password. Please try again.',
};

const fields = [
  { name: 'password', label: 'New password' },
  { name: 'confirmation', label: 'Repeat new password' },
] as const;

export default function UpdatePasswordForm({ email }: { email?: string }) {
  // Controlled, so the form reset after an action keeps what was typed
  const [values, setValues] = useState({ password: '', confirmation: '' });
  const [result, formAction, pending] = useActionState(
    async (_previous: PasswordResult | null, formData: FormData) => {
      try {
        return await updatePassword(null, formData);
      } catch {
        // The request itself failed, e.g. the visitor is offline
        return 'failed';
      }
    },
    null
  );

  if (result === 'updated')
    return (
      <div className='flex flex-col items-center gap-5 text-2xl'>
        <p role='status'>Your password has been changed.</p>
        <Link
          href='/admin/products'
          className='text-lg hover:underline'
        >
          Continue to the studio admin
        </Link>
      </div>
    );

  return (
    <form
      action={formAction}
      className='space-y-4 md:space-y-6'
    >
      {email && <p className='text-lg'>New password for {email}</p>}
      {fields.map(({ name, label }) => (
        <div key={name}>
          <label
            htmlFor={name}
            className='block mb-2 text-xl font-medium'
          >
            {label}
          </label>
          <input
            type='password'
            name={name}
            id={name}
            autoComplete='new-password'
            minLength={MIN_PASSWORD_LENGTH}
            required
            value={values[name]}
            onChange={(e) => setValues({ ...values, [name]: e.target.value })}
            className={[inputStyle, 'w-full'].join(' ')}
          />
        </div>
      ))}
      <Button
        theme={customTheme.button}
        color='alternative'
        pill
        className='w-full'
        disabled={pending}
        type='submit'
      >
        Save password
      </Button>
      <p
        role='status'
        className='text-lg'
      >
        {result && resultMessages[result]}
      </p>
    </form>
  );
}
