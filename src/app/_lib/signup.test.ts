import { describe, expect, it } from 'vitest';
import { submitSignup, type Signup } from './signup';

const signup = {
  firstName: 'Ada',
  lastName: 'Lovelace',
  email: 'ada@example.com',
};

const human = async (token: string) => token === 'token-123';

describe('submitSignup', () => {
  it('adds the visitor to the subscribers', async () => {
    const added: Signup[] = [];

    const result = await submitSignup(signup, 'token-123', {
      verifyCaptcha: human,
      addSubscriber: async (subscriber) => {
        added.push(subscriber);
        return { error: null };
      },
    });

    expect(result).toBe('subscribed');
    expect(added).toEqual([signup]);
  });

  it('reports an email that is already subscribed', async () => {
    const result = await submitSignup(signup, 'token-123', {
      verifyCaptcha: human,
      // Postgres unique_violation
      addSubscriber: async () => ({ error: { code: '23505' } }),
    });

    expect(result).toBe('already-subscribed');
  });

  it('reports a failure when the database rejects the signup', async () => {
    const result = await submitSignup(signup, 'token-123', {
      verifyCaptcha: human,
      addSubscriber: async () => ({ error: { code: '42501' } }),
    });

    expect(result).toBe('failed');
  });

  it('reports a failure when the database cannot be reached', async () => {
    const result = await submitSignup(signup, 'token-123', {
      verifyCaptcha: human,
      addSubscriber: async () => {
        throw new Error('fetch failed');
      },
    });

    expect(result).toBe('failed');
  });

  it('ignores capitals and surrounding spaces in the email', async () => {
    const added: Signup[] = [];

    await submitSignup(
      { ...signup, email: '  Ada@Example.COM ' },
      'token-123',
      {
        verifyCaptcha: human,
        addSubscriber: async (subscriber) => {
          added.push(subscriber);
          return { error: null };
        },
      }
    );

    expect(added).toEqual([signup]);
  });

  it.each([
    ['rejects the captcha', human, 'captcha-rejected'],
    [
      'cannot check the captcha',
      async () => {
        throw new Error('fetch failed');
      },
      'failed',
    ],
  ])('adds nobody when the server %s', async (_, verifyCaptcha, expected) => {
    const added: Signup[] = [];

    const result = await submitSignup(signup, 'forged', {
      verifyCaptcha,
      addSubscriber: async (subscriber) => {
        added.push(subscriber);
        return { error: null };
      },
    });

    expect(result).toBe(expected);
    expect(added).toEqual([]);
  });
});
