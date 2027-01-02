// @vitest-environment jsdom
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import EditEntryLink from './editEntryLink';

let user: { app_metadata: Record<string, unknown> } | null;

vi.mock('next/navigation', () => ({ usePathname: () => '/journal' }));
vi.mock('@/app/utils/supabase/client', () => ({
  supabase: {
    auth: {
      getSession: async () => ({ data: { session: user ? { user } : null } }),
    },
  },
}));

afterEach(cleanup);

const show = async () => {
  render(
    <EditEntryLink
      id={3}
      title='Snow day'
    />
  );
  // Lets the session arrive, or a hidden icon would prove nothing
  await act(async () => {});
};

describe('edit icon on a journal entry', () => {
  it('links an admin to the editor', async () => {
    user = { app_metadata: { role: 'admin' } };
    await show();
    expect(screen.getByRole('link').getAttribute('href')).toBe(
      '/admin/journal/3/edit'
    );
  });

  it.each([
    ['a visitor', null],
    ['a signed-in non-admin', { app_metadata: {} }],
  ])('shows nothing to %s', async (_who, signedIn) => {
    user = signedIn;
    await show();
    expect(screen.queryByRole('link')).toBeNull();
  });
});
