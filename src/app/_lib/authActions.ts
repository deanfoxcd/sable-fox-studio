'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { createClient } from '@/app/utils/supabase/server';

export type LoginResult =
  | 'invalid-credentials'
  | 'too-many-attempts'
  | 'failed';

export async function login(
  _previous: LoginResult | null,
  formData: FormData
): Promise<LoginResult> {
  const supabase = await createClient();

  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  };

  const { error } = await supabase.auth.signInWithPassword(data);

  if (error) {
    if (error.code === 'invalid_credentials') return 'invalid-credentials';
    if (error.code === 'over_request_rate_limit') return 'too-many-attempts';
    return 'failed';
  }

  revalidatePath('/admin/products', 'layout');
  redirect('/admin/products');
}

export async function logOut(): Promise<'failed'> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();

  if (error) {
    return 'failed';
  }

  revalidatePath('/', 'layout');
  redirect('/login');
}
