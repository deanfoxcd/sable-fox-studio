'use server';

import {
  changePassword,
  requestReset,
  type PasswordResult,
  type ResetResult,
} from './passwordReset';
import { siteUrl } from './site';
import { createClient } from '@/app/utils/supabase/server';

export async function sendResetEmail(
  _previous: ResetResult | null,
  formData: FormData
): Promise<ResetResult> {
  const supabase = await createClient();

  return requestReset(
    String(formData.get('email') ?? ''),
    // Taken from the deployment, never from the request's headers
    new URL('/auth/confirm', siteUrl).href,
    supabase.auth
  );
}

export async function updatePassword(
  _previous: PasswordResult | null,
  formData: FormData
): Promise<PasswordResult> {
  const supabase = await createClient();

  return changePassword(
    String(formData.get('password') ?? ''),
    String(formData.get('confirmation') ?? ''),
    supabase.auth
  );
}
