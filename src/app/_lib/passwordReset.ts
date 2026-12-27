export const MIN_PASSWORD_LENGTH = 10;

/** Where a visitor goes when a reset link or its session is no longer good. */
export const LINK_ERROR = 'link';
export const LINK_ERROR_PATH = `/forgot-password?error=${LINK_ERROR}`;

type AuthResponse = Promise<{ error: { code?: string } | null }>;

export type ResetResult = 'sent' | 'missing-email' | 'failed';

export type PasswordResult =
  | 'updated'
  | 'too-short'
  | 'mismatch'
  | 'expired'
  | 'same-password'
  | 'weak-password'
  | 'failed';

/** Asks Supabase to email a recovery link. Unknown addresses also report "sent". */
export async function requestReset(
  email: string,
  redirectTo: string,
  auth: {
    resetPasswordForEmail: (
      email: string,
      options: { redirectTo: string }
    ) => AuthResponse;
  }
): Promise<ResetResult> {
  const address = email.trim();
  if (!address) return 'missing-email';
  try {
    const { error } = await auth.resetPasswordForEmail(address, { redirectTo });
    return error ? 'failed' : 'sent';
  } catch {
    return 'failed';
  }
}

/**
 * Signs the visitor in from a recovery link. Supabase's default email sends a
 * `code`, which only works in the browser that asked for it. A template that
 * sends a `token_hash` works in any browser.
 */
export async function confirmRecovery(
  params: URLSearchParams,
  auth: {
    verifyOtp: (otp: { token_hash: string; type: 'recovery' }) => AuthResponse;
    exchangeCodeForSession: (code: string) => AuthResponse;
  }
): Promise<boolean> {
  try {
    const tokenHash = params.get('token_hash');
    if (tokenHash) {
      if (params.get('type') !== 'recovery') return false;
      const { error } = await auth.verifyOtp({
        token_hash: tokenHash,
        type: 'recovery',
      });
      return !error;
    }

    const code = params.get('code');
    if (!code) return false;
    const { error } = await auth.exchangeCodeForSession(code);
    return !error;
  } catch {
    return false;
  }
}

/** Sets a new password for whoever is signed in. */
export async function changePassword(
  password: string,
  confirmation: string,
  auth: {
    getUser: () => Promise<{ data: { user: object | null } }>;
    updateUser: (changes: { password: string }) => AuthResponse;
  }
): Promise<PasswordResult> {
  if (password.length < MIN_PASSWORD_LENGTH) return 'too-short';
  if (password !== confirmation) return 'mismatch';

  const { data } = await auth.getUser();
  if (!data.user) return 'expired';

  const { error } = await auth.updateUser({ password });
  if (!error) return 'updated';
  if (error.code === 'same_password') return 'same-password';
  if (error.code === 'weak_password') return 'weak-password';
  return 'failed';
}
