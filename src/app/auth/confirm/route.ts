import { NextResponse, type NextRequest } from 'next/server';

import { confirmRecovery } from '@/app/_lib/passwordReset';
import { createClient } from '@/app/utils/supabase/server';

/** Where the link in a password reset email lands. */
export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const confirmed = await confirmRecovery(
    request.nextUrl.searchParams,
    supabase.auth
  );

  return NextResponse.redirect(
    new URL(
      confirmed ? '/update-password' : '/forgot-password?error=link',
      request.url
    )
  );
}
