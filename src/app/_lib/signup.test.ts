import { describe, expect, it } from 'vitest';
import { submitSignup, type Signup } from './signup';

const signup = {
  firstName: 'Ada',
  lastName: 'Lovelace',
  email: 'ada@example.com',
};

describe('submitSignup', () => {
  it('adds the visitor to the subscribers', async () => {
    const added: Signup[] = [];

    const result = await submitSignup(signup, {
      addSubscriber: async (subscriber) => {
        added.push(subscriber);
        return { error: null };
      },
    });

    expect(result).toBe('subscribed');
    expect(added).toEqual([signup]);
  });

  it('reports an email that is already subscribed', async () => {
    const result = await submitSignup(signup, {
      // Postgres unique_violation
      addSubscriber: async () => ({ error: { code: '23505' } }),
    });

    expect(result).toBe('already-subscribed');
  });

  it('reports a failure when the database rejects the signup', async () => {
    const result = await submitSignup(signup, {
      addSubscriber: async () => ({ error: { code: '42501' } }),
    });

    expect(result).toBe('failed');
  });

  it('reports a failure when the database cannot be reached', async () => {
    const result = await submitSignup(signup, {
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
      {
        addSubscriber: async (subscriber) => {
          added.push(subscriber);
          return { error: null };
        },
      }
    );

    expect(added).toEqual([signup]);
  });
});
