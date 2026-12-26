'use server';

import { submitSignup, type SignupResult } from './signup';
import { signupAdapters } from './signupAdapters';

export async function subscribe(
  _previous: SignupResult | null,
  formData: FormData
): Promise<SignupResult> {
  const signup = {
    firstName: String(formData.get('firstName') ?? ''),
    lastName: String(formData.get('lastName') ?? ''),
    email: String(formData.get('email') ?? ''),
  };

  return submitSignup(
    signup,
    String(formData.get('recaptchaToken') ?? ''),
    signupAdapters
  );
}
