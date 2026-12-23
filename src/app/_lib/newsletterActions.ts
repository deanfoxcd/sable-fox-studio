'use server';

import { supabase } from '../utils/supabase/client';
import { submitSignup, type SignupResult } from './signup';

export async function save(
  _previous: SignupResult | null,
  formData: FormData
): Promise<SignupResult> {
  const signup = {
    firstName: String(formData.get('firstName') ?? ''),
    lastName: String(formData.get('lastName') ?? ''),
    email: String(formData.get('email') ?? ''),
  };

  return submitSignup(signup, {
    async addSubscriber(subscriber) {
      const { error } = await supabase.from('subscribers').insert([subscriber]);
      if (error) console.log(error);
      return { error };
    },
  });
}
