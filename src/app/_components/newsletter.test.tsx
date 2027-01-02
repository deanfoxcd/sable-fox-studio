// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import Newsletter from './newsletter';
import { subscribe } from '@/app/_lib/newsletterActions';

// The server action is the network boundary
vi.mock('@/app/_lib/newsletterActions', () => ({ subscribe: vi.fn() }));

// The captcha widget is Google's
const getResponse = vi.fn<() => string>();
const reset = vi.fn();

beforeEach(() => {
  getResponse.mockReturnValue('token-123');
  vi.stubGlobal('grecaptcha', { getResponse, reset, render: () => 7 });
});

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
  vi.unstubAllGlobals();
});

describe('Newsletter', () => {
  it('thanks a new subscriber and clears the form', async () => {
    vi.mocked(subscribe).mockResolvedValue('subscribed');

    expect(await signUp()).toBe('Thanks for joining! You are on the list.');
    expect(input('Email address').value).toBe('');
    expect(input('First Name').value).toBe('');
  });

  it('says when the email is already subscribed', async () => {
    vi.mocked(subscribe).mockResolvedValue('already-subscribed');

    expect(await signUp()).toBe('That email is already subscribed.');
  });

  it('keeps what the visitor typed after a failure', async () => {
    vi.mocked(subscribe).mockResolvedValue('failed');

    expect(await signUp()).toBe(
      'Sorry, we could not sign you up. Please try again.'
    );
    expect(input('Email address').value).toBe('ada@example.com');
    expect(input('First Name').value).toBe('Ada');
  });

  it('shows the failure message when the request never arrives', async () => {
    vi.mocked(subscribe).mockRejectedValue(new Error('offline'));

    expect(await signUp()).toBe(
      'Sorry, we could not sign you up. Please try again.'
    );
    expect(input('Email address').value).toBe('ada@example.com');
    expect(reset).toHaveBeenCalledWith(7);
  });

  it('sends its own captcha token, then asks for a new one', async () => {
    vi.mocked(subscribe).mockResolvedValue('subscribed');
    await signUp();

    const formData = vi.mocked(subscribe).mock.calls[0][0];
    expect(formData.get('recaptchaToken')).toBe('token-123');
    expect(getResponse).toHaveBeenCalledWith(7);
    expect(reset).toHaveBeenCalledWith(7);
  });

  it('asks for the captcha before signing up', async () => {
    getResponse.mockReturnValue('');

    expect(await signUp()).toBe('Please complete the reCAPTCHA.');
    expect(subscribe).not.toHaveBeenCalled();
    expect(reset).not.toHaveBeenCalled();
    expect(input('Email address').value).toBe('ada@example.com');
  });
});
