// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import JournalEditor from './journalEditor';

let finishSave: (result: { id?: number; error?: string }) => void;

vi.mock('@/app/_lib/journalActions', () => ({
  saveEntry: () => new Promise((resolve) => (finishSave = resolve)),
}));
vi.mock('@/app/utils/supabase/client', () => ({ supabase: {} }));

beforeEach(() => localStorage.clear());
afterEach(cleanup);

const title = () => screen.getByLabelText('Title') as HTMLInputElement;
const type = (value: string) =>
  fireEvent.change(title(), { target: { value } });
const bold = () =>
  screen.findByRole('button', { name: 'Bold' }) as Promise<HTMLElement>;

describe('journal editor', () => {
  it('locks the toolbar while saving', async () => {
    render(<JournalEditor />);
    const button = await bold();
    expect(button.matches(':disabled')).toBe(false);

    type('Snow day');
    fireEvent.click(screen.getByRole('button', { name: 'Save draft' }));
    await waitFor(() => expect(button.matches(':disabled')).toBe(true));

    finishSave({ id: 7 });
    await screen.findByText('Draft saved.');
    expect(button.matches(':disabled')).toBe(false);
  });

  it('brings back writing that was left unsaved', async () => {
    const first = render(<JournalEditor />);
    await bold();
    type('Half finished');
    // Leaving with the browser's Back button just removes the page
    first.unmount();

    render(<JournalEditor />);
    await waitFor(() => expect(title().value).toBe('Half finished'));

    fireEvent.click(screen.getByRole('button', { name: 'Discard them' }));
    expect(title().value).toBe('');
    expect(localStorage.length).toBe(0);
  });

  it('keeps nothing once the entry is saved', async () => {
    render(<JournalEditor />);
    await bold();
    type('Snow day');
    fireEvent.click(screen.getByRole('button', { name: 'Save draft' }));
    await waitFor(() => expect(finishSave).toBeDefined());
    finishSave({ id: 7 });
    await screen.findByText('Draft saved.');
    expect(localStorage.length).toBe(0);
  });

  it('keeps the writing when the save fails', async () => {
    render(<JournalEditor />);
    await bold();
    type('Snow day');
    fireEvent.click(screen.getByRole('button', { name: 'Save draft' }));
    finishSave({ error: 'nope' });
    await screen.findByText('nope');
    expect(localStorage.length).toBe(1);
  });
});
