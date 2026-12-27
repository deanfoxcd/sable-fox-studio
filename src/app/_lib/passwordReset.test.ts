import { describe, expect, it, vi } from 'vitest';
import { changePassword, confirmRecovery, requestReset } from './passwordReset';

const ok = { error: null };
const rejected = { error: { code: 'whatever' } };

describe('requestReset', () => {
  const redirectTo = 'https://example.com/auth/confirm';

  it('asks for a reset email that links back to the site', async () => {
    const resetPasswordForEmail = vi.fn(async () => ok);

    const result = await requestReset(' Ada@Example.com ', redirectTo, {
      resetPasswordForEmail,
    });

    expect(result).toBe('sent');
    expect(resetPasswordForEmail).toHaveBeenCalledWith('Ada@Example.com', {
      redirectTo,
    });
  });

  it('asks for an email address before sending anything', async () => {
    const resetPasswordForEmail = vi.fn(async () => ok);

    const result = await requestReset('  ', redirectTo, {
      resetPasswordForEmail,
    });

    expect(result).toBe('missing-email');
    expect(resetPasswordForEmail).not.toHaveBeenCalled();
  });

  it('reports a failure', async () => {
    expect(
      await requestReset('ada@example.com', redirectTo, {
        resetPasswordForEmail: async () => rejected,
      })
    ).toBe('failed');
    expect(
      await requestReset('ada@example.com', redirectTo, {
        resetPasswordForEmail: async () => {
          throw new Error('offline');
        },
      })
    ).toBe('failed');
  });
});

describe('confirmRecovery', () => {
  const fakeAuth = () => ({
    verifyOtp: vi.fn(async () => ok),
    exchangeCodeForSession: vi.fn(async () => ok),
  });
  const params = (query: string) => new URLSearchParams(query);

  it('accepts a link carrying a code', async () => {
    const auth = fakeAuth();

    expect(await confirmRecovery(params('code=abc'), auth)).toBe(true);
    expect(auth.exchangeCodeForSession).toHaveBeenCalledWith('abc');
  });

  it('accepts a link carrying a recovery token hash', async () => {
    const auth = fakeAuth();

    expect(
      await confirmRecovery(params('token_hash=abc&type=recovery'), auth)
    ).toBe(true);
    expect(auth.verifyOtp).toHaveBeenCalledWith({
      token_hash: 'abc',
      type: 'recovery',
    });
  });

  it('refuses tokens meant for something other than recovery', async () => {
    const auth = fakeAuth();

    expect(
      await confirmRecovery(params('token_hash=abc&type=invite'), auth)
    ).toBe(false);
    expect(auth.verifyOtp).not.toHaveBeenCalled();
  });

  it('refuses the link when Supabase cannot be reached', async () => {
    const offline = async () => {
      throw new Error('offline');
    };
    const auth = { verifyOtp: offline, exchangeCodeForSession: offline };

    expect(await confirmRecovery(params('code=abc'), auth)).toBe(false);
  });

  it('refuses an expired or used link', async () => {
    const auth = {
      verifyOtp: async () => rejected,
      exchangeCodeForSession: async () => rejected,
    };

    expect(await confirmRecovery(params('code=abc'), auth)).toBe(false);
    expect(
      await confirmRecovery(params('token_hash=abc&type=recovery'), auth)
    ).toBe(false);
    expect(await confirmRecovery(params('error=access_denied'), auth)).toBe(
      false
    );
  });
});

describe('changePassword', () => {
  const fakeAuth = (error: { code?: string } | null = null) => ({
    getUser: async () => ({ data: { user: { id: '1' } } }),
    updateUser: vi.fn(async () => ({ error })),
  });

  it('saves a password of ten characters', async () => {
    const auth = fakeAuth();

    expect(await changePassword('abcdefghij', 'abcdefghij', auth)).toBe(
      'updated'
    );
    expect(auth.updateUser).toHaveBeenCalledWith({ password: 'abcdefghij' });
  });

  it('refuses a password under ten characters', async () => {
    const auth = fakeAuth();

    expect(await changePassword('abcdefghi', 'abcdefghi', auth)).toBe(
      'too-short'
    );
    expect(auth.updateUser).not.toHaveBeenCalled();
  });

  it('refuses two different passwords', async () => {
    const auth = fakeAuth();

    expect(await changePassword('abcdefghij', 'abcdefghik', auth)).toBe(
      'mismatch'
    );
    expect(auth.updateUser).not.toHaveBeenCalled();
  });

  it('needs a signed-in visitor', async () => {
    const auth = {
      ...fakeAuth(),
      getUser: async () => ({ data: { user: null } }),
    };

    expect(await changePassword('abcdefghij', 'abcdefghij', auth)).toBe(
      'expired'
    );
    expect(auth.updateUser).not.toHaveBeenCalled();
  });

  it.each([
    ['same_password', 'same-password'],
    ['weak_password', 'weak-password'],
    ['unexpected_failure', 'failed'],
  ])('explains the %s error', async (code, result) => {
    expect(
      await changePassword('abcdefghij', 'abcdefghij', fakeAuth({ code }))
    ).toBe(result);
  });
});
