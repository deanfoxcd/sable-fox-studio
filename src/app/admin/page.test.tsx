// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import AdminPage from './page';

vi.mock('@/app/utils/supabase/server', () => ({
  createClient: async () => ({}),
}));
const requireAdmin = vi.fn();
vi.mock('@/app/utils/supabase/admin', () => ({
  requireAdmin: () => requireAdmin(),
}));

afterEach(cleanup);

describe('admin landing page', () => {
  it('links to each admin task', async () => {
    render(await AdminPage());

    const hrefs = screen
      .getAllByRole('link')
      .map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual([
      '/admin/portfolio',
      '/admin/journal',
      '/admin/products',
    ]);
    expect(requireAdmin).toHaveBeenCalled();
  });
});
