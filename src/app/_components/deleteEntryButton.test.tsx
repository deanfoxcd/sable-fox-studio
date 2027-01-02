// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import DeleteEntryButton from './deleteEntryButton';
import { deleteEntry } from '@/app/_lib/journalActions';

// The server action is the network boundary
vi.mock('@/app/_lib/journalActions', () => ({ deleteEntry: vi.fn() }));

const confirm = vi.fn<() => boolean>();

beforeEach(() => vi.stubGlobal('confirm', confirm));
afterEach(() => {
  cleanup();
  vi.resetAllMocks();
  vi.unstubAllGlobals();
});

function clickDelete() {
  render(
    <DeleteEntryButton
      id={7}
      title='Snow day'
    />
  );
  fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
}

describe('delete entry button', () => {
  it('deletes nothing unless confirmed', () => {
    confirm.mockReturnValue(false);
    clickDelete();

    expect(deleteEntry).not.toHaveBeenCalled();
  });

  it('shows why the entry could not be deleted', async () => {
    confirm.mockReturnValue(true);
    vi.mocked(deleteEntry).mockResolvedValue({ error: 'nope' });
    clickDelete();

    expect(await screen.findByText('nope')).toBeTruthy();
    expect(deleteEntry).toHaveBeenCalledWith(7);
  });

  it('says to check the list when the request never arrives', async () => {
    confirm.mockReturnValue(true);
    vi.mocked(deleteEntry).mockRejectedValue(new Error('offline'));
    clickDelete();

    expect(
      await screen.findByText(
        'Something went wrong. Reload and check the list.'
      )
    ).toBeTruthy();
  });
});
