// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import ContactForm from './contactForm';

// The captcha widget and the network are the boundaries
const getResponse = vi.fn<() => string>();
const fetchMock = vi.fn();
const alertMock = vi.fn();
const reset = vi.fn();

const field = (label: string) => screen.getByLabelText<HTMLInputElement>(label);

function fillIn() {
  render(<ContactForm />);
  const values = {
    'First Name': 'Ada',
    'Last Name': 'Lovelace',
    Email: 'ada@example.com',
    Subject: 'Commission',
    Message: 'Hello',
  };
  for (const [label, value] of Object.entries(values)) {
    fireEvent.change(field(label), { target: { value } });
  }
}

async function send() {
  fireEvent.click(screen.getByRole('button', { name: 'Send Message' }));
  await waitFor(() =>
    expect(screen.getByRole('status').textContent).not.toBe('')
  );
  return screen.getByRole('status').textContent;
}

beforeEach(() => {
  getResponse.mockReturnValue('token');
  vi.stubGlobal('grecaptcha', {
    getResponse,
    render: vi.fn(),
    reset,
  });
  vi.stubGlobal('fetch', fetchMock);
  vi.stubGlobal('alert', alertMock);
});

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('ContactForm', () => {
  it('confirms a sent message and clears the form', async () => {
    fetchMock.mockResolvedValue({ ok: true });
    fillIn();

    expect(await send()).toBe('Thanks! Your message has been sent.');
    expect(field('Email').value).toBe('');
    expect(alertMock).not.toHaveBeenCalled();
  });

  it.each([
    ['the server rejects it', () => fetchMock.mockResolvedValue({ ok: false })],
    [
      'the request never arrives',
      () => fetchMock.mockRejectedValue(new Error()),
    ],
  ])('keeps what was typed when %s', async (_, arrange) => {
    arrange();
    fillIn();

    expect(await send()).toBe(
      'Sorry, your message could not be sent. Please try again.'
    );
    expect(field('Email').value).toBe('ada@example.com');
    expect(alertMock).not.toHaveBeenCalled();
  });

  it('asks for the captcha before sending', async () => {
    getResponse.mockReturnValue('');
    fillIn();

    expect(await send()).toBe('Please complete the reCAPTCHA.');
    expect(fetchMock).not.toHaveBeenCalled();
    expect(alertMock).not.toHaveBeenCalled();
  });

  it('waits for the connection before reloading the captcha', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    fetchMock.mockRejectedValue(new Error('offline'));
    fillIn();
    await send();

    // Reloading offline would replace the widget with a broken frame
    expect(reset).not.toHaveBeenCalled();

    fireEvent(window, new Event('online'));
    expect(reset).toHaveBeenCalledOnce();
  });
});
