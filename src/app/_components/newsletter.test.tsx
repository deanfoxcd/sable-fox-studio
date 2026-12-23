// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import Newsletter from './newsletter';
import { save } from '../_lib/newsletterActions';

// The server action is the network boundary
vi.mock('../_lib/newsletterActions', () => ({ save: vi.fn() }));

const input = (placeholder: string) =>
  screen.getByPlaceholderText<HTMLInputElement>(placeholder);

async function signUp() {
  render(<Newsletter />);
  fireEvent.change(input('First Name'), { target: { value: 'Ada' } });
  fireEvent.change(input('Email address'), {
    target: { value: 'ada@example.com' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Join the club' }));
  await waitFor(() =>
    expect(screen.getByRole('status').textContent).not.toBe('')
  );
  return screen.getByRole('status').textContent;
}

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

describe('Newsletter', () => {
  it('thanks a new subscriber and clears the form', async () => {
    vi.mocked(save).mockResolvedValue('subscribed');

    expect(await signUp()).toBe('Thanks for joining! You are on the list.');
    expect(input('Email address').value).toBe('');
    expect(input('First Name').value).toBe('');
  });

  it('says when the email is already subscribed', async () => {
    vi.mocked(save).mockResolvedValue('already-subscribed');

    expect(await signUp()).toBe('That email is already subscribed.');
  });

  it('keeps what the visitor typed after a failure', async () => {
    vi.mocked(save).mockResolvedValue('failed');

    expect(await signUp()).toBe(
      'Sorry, we could not sign you up. Please try again.'
    );
    expect(input('Email address').value).toBe('ada@example.com');
    expect(input('First Name').value).toBe('Ada');
  });

  it('shows the failure message when the request never arrives', async () => {
    vi.mocked(save).mockRejectedValue(new Error('offline'));

    expect(await signUp()).toBe(
      'Sorry, we could not sign you up. Please try again.'
    );
    expect(input('Email address').value).toBe('ada@example.com');
  });
});
