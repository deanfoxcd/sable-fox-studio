import type { Metadata } from 'next';

import ForgotPasswordForm from '@/app/_components/forgotPasswordForm';
import { LINK_ERROR } from '@/app/_lib/passwordReset';

export const metadata: Metadata = {
  title: 'Reset password',
  robots: { index: false },
};

export default async function ForgotPassword({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <section className='min-h-screen mx-auto mt-10 w-full max-w-md px-6 text-white'>
      {error === LINK_ERROR && (
        <p
          role='alert'
          className='mb-6 text-lg'
        >
          That reset link did not work. It may have expired, already been used,
          or been opened in a different browser. Request a new one below.
        </p>
      )}
      <ForgotPasswordForm />
    </section>
  );
}
