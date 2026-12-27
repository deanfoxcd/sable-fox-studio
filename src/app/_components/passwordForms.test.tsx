// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import ForgotPasswordForm from './forgotPasswordForm';
import UpdatePasswordForm from './updatePasswordForm';
import { sendResetEmail, updatePassword } from '../_lib/passwordActions';

// The server actions are the network boundary
vi.mock('../_lib/passwordActions', () => ({
  sendResetEmail: vi.fn(),
  updatePassword: vi.fn(),
}));

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

async function submit(button: string) {
  fireEvent.click(screen.getByRole('button', { name: button }));
  await waitFor(() =>
    expect(screen.getByRole('status').textContent).not.toBe('')
  );
  return screen.getByRole('status').textContent;
}

describe('password forms when the request never arrives', () => {
  it('says the reset email could not be sent', async () => {
    vi.mocked(sendResetEmail).mockRejectedValue(new Error('offline'));
    render(<ForgotPasswordForm />);
    type('Email', 'ada@example.com');

    expect(await submit('Send reset link')).toBe(
      'Sorry, we could not send the email. Please try again in a while.'
    );
  });

  it('says the new password could not be saved', async () => {
    vi.mocked(updatePassword).mockRejectedValue(new Error('offline'));
    render(<UpdatePasswordForm />);
    type('New password', 'abcdefghij');
    type('Repeat new password', 'abcdefghij');

    expect(await submit('Save password')).toBe(
      'Sorry, we could not save your password. Please try again.'
    );
  });
});
