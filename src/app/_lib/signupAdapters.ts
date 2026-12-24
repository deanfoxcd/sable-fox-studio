import { supabase } from '../utils/supabase/client';
import type { SignupDeps } from './signup';

/** The subscribers table in Supabase. */
export const signupAdapters: SignupDeps = {
  async addSubscriber(subscriber) {
    const { error } = await supabase.from('subscribers').insert([subscriber]);
    if (error) console.log(error);
    return { error };
  },
};
