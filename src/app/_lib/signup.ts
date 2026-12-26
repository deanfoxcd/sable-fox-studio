export type Signup = {
  firstName: string;
  lastName: string;
  email: string;
};

export type SignupDeps = {
  verifyCaptcha: (token: string) => Promise<boolean>;
  addSubscriber: (
    signup: Signup
  ) => Promise<{ error: { code?: string } | null }>;
};

export type SignupResult =
  | 'subscribed'
  | 'already-subscribed'
  | 'captcha-rejected'
  | 'failed';

// Postgres unique_violation: the email column is unique
const DUPLICATE_KEY = '23505';

/** Verifies the captcha, then adds the subscriber. Failures are returned, not thrown. */
export async function submitSignup(
  signup: Signup,
  recaptchaToken: string,
  { verifyCaptcha, addSubscriber }: SignupDeps
): Promise<SignupResult> {
  try {
    if (!(await verifyCaptcha(recaptchaToken))) return 'captcha-rejected';
    // The unique index is case-sensitive, so normalize before inserting
    const email = signup.email.trim().toLowerCase();
    const { error } = await addSubscriber({ ...signup, email });
    if (!error) return 'subscribed';
    return error.code === DUPLICATE_KEY ? 'already-subscribed' : 'failed';
  } catch {
    return 'failed';
  }
}
