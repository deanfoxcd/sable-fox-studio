import { NextResponse, type NextRequest } from 'next/server';

import { confirmRecovery, LINK_ERROR_PATH } from '@/app/_lib/passwordReset';
import { createClient } from '@/app/utils/supabase/server';

/** Where the link in a password reset email lands. */
export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const confirmed = await confirmRecovery(
    request.nextUrl.searchParams,
    supabase.auth
  );

  return NextResponse.redirect(
    new URL(confirmed ? '/update-password' : LINK_ERROR_PATH, request.url)
  );
}
