import { describe, expect, it } from 'vitest';
import { submitInquiry, type Email } from './inquiry';

const inquiry = {
  firstName: 'Ada',
  lastName: 'Lovelace',
  email: 'ada@example.com',
  subject: 'Commissions',
  message: 'Do you paint dogs?',
  recaptchaToken: 'token-123',
};

function fakes() {
  const sent: Email[] = [];
  return {
    sent,
    verifyCaptcha: async (token: string) => token === 'token-123',
    sendMail: async (email: Email) => {
      sent.push(email);
    },
  };
}

describe('submitInquiry', () => {
  it('emails the inquiry, with replies going to the visitor', async () => {
    const deps = fakes();

    expect(await submitInquiry(inquiry, deps)).toBe('sent');
    expect(deps.sent).toEqual([
      {
        replyTo: 'ada@example.com',
        subject: 'New Contact Form Submission from Ada Lovelace: Commissions',
        text: 'Name: Ada Lovelace\nEmail: ada@example.com\nSubject: Commissions\nMessage: Do you paint dogs?',
      },
    ]);
  });

  it('sends nothing when the captcha is rejected', async () => {
    const deps = fakes();

    const result = await submitInquiry(
      { ...inquiry, recaptchaToken: 'forged' },
      deps
    );

    expect(result).toBe('captcha-rejected');
    expect(deps.sent).toEqual([]);
  });

  it('sends nothing when the captcha cannot be checked', async () => {
    const deps = fakes();
    deps.verifyCaptcha = async () => {
      throw new Error('Google is unreachable');
    };

    expect(await submitInquiry(inquiry, deps)).toBe('captcha-unavailable');
    expect(deps.sent).toEqual([]);
  });

  it('reports when the email cannot be sent', async () => {
    const deps = fakes();
    deps.sendMail = async () => {
      throw new Error('Gmail is unreachable');
    };

    expect(await submitInquiry(inquiry, deps)).toBe('send-failed');
  });
});
