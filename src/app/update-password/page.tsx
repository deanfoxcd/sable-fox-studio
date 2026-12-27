import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import UpdatePasswordForm from '../_components/updatePasswordForm';
import { createClient } from '../utils/supabase/server';

export const metadata: Metadata = {
  title: 'New password',
  robots: { index: false },
};

export default async function UpdatePassword() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/forgot-password?error=link');

  return (
    <section className='min-h-screen mx-auto mt-10 w-full max-w-md px-6 text-white'>
      <UpdatePasswordForm email={user.email} />
    </section>
  );
}
