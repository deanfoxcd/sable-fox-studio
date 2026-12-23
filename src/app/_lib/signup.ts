export type Signup = {
  firstName: string;
  lastName: string;
  email: string;
};

export type SignupDeps = {
  addSubscriber: (
    signup: Signup
  ) => Promise<{ error: { code?: string } | null }>;
};

export type SignupResult = 'subscribed' | 'already-subscribed' | 'failed';

// Postgres unique_violation: the email column is unique
const DUPLICATE_KEY = '23505';

/** Adds a newsletter subscriber. Failures are returned, not thrown. */
export async function submitSignup(
  signup: Signup,
  { addSubscriber }: SignupDeps
): Promise<SignupResult> {
  try {
    // The unique index is case-sensitive, so normalize before inserting
    const email = signup.email.trim().toLowerCase();
    const { error } = await addSubscriber({ ...signup, email });
    if (!error) return 'subscribed';
    return error.code === DUPLICATE_KEY ? 'already-subscribed' : 'failed';
  } catch {
    return 'failed';
  }
}
