import { createClient } from '@supabase/supabase-js';

import type { SignupDeps } from './signup';
import { verifyCaptcha } from './verifyCaptcha';

/** Google reCAPTCHA and the subscribers table in Supabase. */
export const signupAdapters: SignupDeps = {
  verifyCaptcha,

  async addSubscriber(subscriber) {
    // Server only: the secret key bypasses row policies
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SECRET_KEY!,
      { auth: { persistSession: false } }
    );
    const { error } = await supabase.from('subscribers').insert([subscriber]);
    if (error) console.log(error);
    return { error };
  },
};
