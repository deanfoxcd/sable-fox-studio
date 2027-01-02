'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

import { isAdmin } from '@/app/utils/supabase/admin';
import { supabase } from '@/app/utils/supabase/client';

// Asked in the browser, so public pages can still be built once for everyone.
// This only decides what to show: the admin pages do their own check.
export function useIsAdmin() {
  const pathname = usePathname();
  const [admin, setAdmin] = useState(false);

  // Signing in and out happens on the server, so look again on each page
  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data }) => setAdmin(isAdmin(data.session?.user ?? null)));
  }, [pathname]);

  return admin;
}
