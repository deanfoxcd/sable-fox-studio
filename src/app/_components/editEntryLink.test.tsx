// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import EditEntryLink from './editEntryLink';

let user: { app_metadata: Record<string, unknown> } | null;

vi.mock('../utils/supabase/client', () => ({
  supabase: {
    auth: {
      onAuthStateChange: (callback: (e: string, s: unknown) => void) => {
        callback('INITIAL_SESSION', user ? { user } : null);
        return { data: { subscription: { unsubscribe: () => {} } } };
      },
    },
  },
}));

afterEach(cleanup);

const show = () =>
  render(
    <EditEntryLink
      id={3}
      title='Snow day'
    />
  );

describe('edit icon on a journal entry', () => {
  it('links an admin to the editor', () => {
    user = { app_metadata: { role: 'admin' } };
    show();
    expect(screen.getByRole('link').getAttribute('href')).toBe(
      '/admin/journal/3/edit'
    );
  });

  it.each([
    ['a visitor', null],
    ['a signed-in non-admin', { app_metadata: {} }],
  ])('shows nothing to %s', (_who, signedIn) => {
    user = signedIn;
    show();
    expect(screen.queryByRole('link')).toBeNull();
  });
});
