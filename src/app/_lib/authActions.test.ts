import { beforeEach, describe, expect, it, vi } from 'vitest';
import { login, logOut } from './authActions';

let signInError: { code: string } | null;
let signOutError: { code: string } | null;

vi.mock('next/cache', () => ({ revalidatePath: () => {} }));
vi.mock('next/navigation', () => ({
  // The real redirect stops the action by throwing
  redirect: (path: string) => {
    throw new Error(`redirect:${path}`);
  },
}));
vi.mock('@/app/utils/supabase/server', () => ({
  createClient: async () => ({
    auth: {
      signInWithPassword: async () => ({ error: signInError }),
      signOut: async () => ({ error: signOutError }),
    },
  }),
}));

const attempt = () => {
  const formData = new FormData();
  formData.set('email', 'ada@example.com');
  formData.set('password', 'made-up-password');
  return login(null, formData);
};

describe('login', () => {
  beforeEach(() => {
    signInError = null;
  });

  it('goes to the admin after a successful sign-in', async () => {
    await expect(attempt()).rejects.toThrow('redirect:/admin/products');
  });

  it('reports a wrong email or password', async () => {
    signInError = { code: 'invalid_credentials' };

    expect(await attempt()).toBe('invalid-credentials');
  });

  it('reports too many attempts', async () => {
    signInError = { code: 'over_request_rate_limit' };

    expect(await attempt()).toBe('too-many-attempts');
  });

  it('reports any other failure', async () => {
    signInError = { code: 'unexpected_failure' };

    expect(await attempt()).toBe('failed');
  });
});

describe('logOut', () => {
  beforeEach(() => {
    signOutError = null;
  });

  it('goes to the login page', async () => {
    await expect(logOut()).rejects.toThrow('redirect:/login');
  });

  it('reports a failure', async () => {
    signOutError = { code: 'unexpected_failure' };

    expect(await logOut()).toBe('failed');
  });
});
