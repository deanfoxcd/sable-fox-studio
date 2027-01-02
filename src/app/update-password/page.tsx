import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import UpdatePasswordForm from '@/app/_components/updatePasswordForm';
import { LINK_ERROR_PATH } from '@/app/_lib/passwordReset';
import { createClient } from '@/app/utils/supabase/server';

export const metadata: Metadata = {
  title: 'New password',
  robots: { index: false },
};

export default async function UpdatePassword() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect(LINK_ERROR_PATH);

  return (
    <section className='min-h-screen mx-auto mt-10 w-full max-w-md px-6 text-white'>
      <UpdatePasswordForm email={user.email} />
    </section>
  );
}
