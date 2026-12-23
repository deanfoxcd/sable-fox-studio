import type { User } from '@supabase/supabase-js';
import { redirect } from 'next/navigation';

import type { createClient } from './server';

// app_metadata can only be written by the project owner, never by the account itself
export function isAdmin(user: User | null) {
  return user?.app_metadata?.role === 'admin';
}

// Server actions are public endpoints, so each one that writes has to check
export async function requireAdmin(
  supabase: Awaited<ReturnType<typeof createClient>>
) {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!isAdmin(user)) redirect('/login');
}
