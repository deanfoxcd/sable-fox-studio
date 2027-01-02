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
import LoginForm from './loginForm';
import LogOutButton from './logOutButton';
import UpdatePasswordForm from './updatePasswordForm';
import { login, logOut } from '@/app/_lib/authActions';
import { sendResetEmail, updatePassword } from '@/app/_lib/passwordActions';

// The server actions are the network boundary
vi.mock('@/app/_lib/authActions', () => ({ login: vi.fn(), logOut: vi.fn() }));
vi.mock('@/app/_lib/passwordActions', () => ({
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

describe('auth forms when the request never arrives', () => {
  it('says the sign-in could not be completed', async () => {
    vi.mocked(login).mockRejectedValue(new Error('offline'));
    render(<LoginForm />);
    type('Email', 'ada@example.com');
    type('Password', 'made-up-password');

    expect(await submit('Sign In')).toBe(
      'Sorry, we could not sign you in. Please try again.'
    );
  });

  it('says the sign-out could not be completed', async () => {
    vi.mocked(logOut).mockRejectedValue(new Error('offline'));
    render(<LogOutButton />);

    expect(await submit('Log Out')).toBe(
      'Sorry, we could not sign you out. Please try again.'
    );
  });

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

describe('login form', () => {
  it('does not send blank fields', () => {
    render(<LoginForm />);
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));

    expect(login).not.toHaveBeenCalled();
  });
});
