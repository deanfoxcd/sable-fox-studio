import { requireAdmin } from './admin';
import { createClient } from './server';

// For admin pages and the server actions that write. Kept apart from admin.ts, which the browser
// imports and so must not reach for the server's cookies.
export async function adminClient() {
  const supabase = await createClient();
  await requireAdmin(supabase);
  return supabase;
}
