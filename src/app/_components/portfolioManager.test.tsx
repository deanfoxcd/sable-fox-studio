// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import PortfolioManager from './portfolioManager';
import {
  deletePortfolioImage,
  movePortfolioImage,
  updatePortfolioAlt,
} from '@/app/_lib/portfolioActions';
import type { PortfolioImage } from '@/app/types';

// The server actions are the network boundary
vi.mock('@/app/_lib/portfolioActions', () => ({
  addPortfolioImage: vi.fn(),
  deletePortfolioImage: vi.fn(),
  movePortfolioImage: vi.fn(),
  updatePortfolioAlt: vi.fn(),
}));
vi.mock('@/app/utils/supabase/client', () => ({ supabase: {} }));

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
  vi.unstubAllGlobals();
});

const images = [
  { id: 1, alt: 'Fox', image_url: '/fox.jpg' },
  { id: 2, alt: 'Owl', image_url: '/owl.jpg' },
] as PortfolioImage[];

const click = (name: string) =>
  fireEvent.click(
    screen
      .getAllByRole<HTMLButtonElement>('button', { name })
      .find((button) => !button.disabled)!
  );

describe('portfolio row when the request never arrives', () => {
  const lost = 'Something went wrong. Reload and check the list.';

  it('keeps the page and says so after a move', async () => {
    vi.mocked(movePortfolioImage).mockRejectedValue(new Error('offline'));
    render(<PortfolioManager images={images} />);
    click('Move down');

    expect(await screen.findByText(lost)).toBeTruthy();
  });

  it('keeps the page and says so after a delete', async () => {
    vi.stubGlobal('confirm', () => true);
    vi.mocked(deletePortfolioImage).mockRejectedValue(new Error('offline'));
    render(<PortfolioManager images={images} />);
    click('Delete');

    expect(await screen.findByText(lost)).toBeTruthy();
  });

  it('keeps the new description after a save', async () => {
    vi.mocked(updatePortfolioAlt).mockRejectedValue(new Error('offline'));
    render(<PortfolioManager images={images} />);
    fireEvent.change(screen.getByDisplayValue('Fox'), {
      target: { value: 'Red fox' },
    });
    click('Save');

    expect(await screen.findByText(lost)).toBeTruthy();
    expect(screen.getByDisplayValue('Red fox')).toBeTruthy();
  });
});
