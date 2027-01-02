// @vitest-environment jsdom
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { FooterComponent } from './footer';

let user: { app_metadata: Record<string, unknown> } | null;
let pathname = '/';

vi.mock('next/navigation', () => ({ usePathname: () => pathname }));
vi.mock('@/app/utils/supabase/client', () => ({
  supabase: {
    auth: {
      getSession: async () => ({ data: { session: user ? { user } : null } }),
    },
  },
}));

afterEach(() => {
  cleanup();
  pathname = '/';
});

const logoHref = () =>
  screen
    .getByAltText('Sable Fox Studio Logo')
    .closest('a')
    ?.getAttribute('href');

const admin = { app_metadata: { role: 'admin' } };

describe('footer logo', () => {
  it('links an admin straight to the admin page', async () => {
    user = admin;
    render(<FooterComponent />);
    await waitFor(() => expect(logoHref()).toBe('/admin'));
  });

  it.each([
    ['a visitor', null],
    ['a signed-in non-admin', { app_metadata: {} }],
  ])('links %s to the sign-in page', async (_who, signedIn) => {
    user = signedIn;
    render(<FooterComponent />);
    // Lets the session arrive, or this would only see the starting link
    await act(async () => {});
    expect(logoHref()).toBe('/login');
  });

  // Signing in and out happens on the server, so the footer has to look again
  it('notices a sign-in once the page changes', async () => {
    user = null;
    pathname = '/login';
    const { rerender } = render(<FooterComponent />);

    user = admin;
    pathname = '/';
    rerender(<FooterComponent />);

    await waitFor(() => expect(logoHref()).toBe('/admin'));
  });
});
