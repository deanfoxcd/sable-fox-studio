// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import Login from './page';

let user: { id: string } | null;

// Only the server client can read the session cookies during a server render
vi.mock('@/app/utils/supabase/server', () => ({
  createClient: async () => ({
    auth: { getUser: async () => ({ data: { user } }) },
  }),
}));
vi.mock('@/app/utils/supabase/client', () => ({
  supabase: { auth: { getUser: async () => ({ data: { user: null } }) } },
}));
vi.mock('@/app/_lib/authActions', () => ({ login: vi.fn() }));

afterEach(cleanup);

describe('login page', () => {
  it('says so when the visitor is already signed in', async () => {
    user = { id: '1' };
    render(await Login({}));

    expect(screen.getByText('You are already logged in')).toBeTruthy();
    expect(screen.queryByLabelText('Password')).toBeNull();
  });

  it('shows the form to a signed-out visitor', async () => {
    user = null;
    render(await Login({}));

    expect(screen.getByLabelText('Password')).toBeTruthy();
  });
});
