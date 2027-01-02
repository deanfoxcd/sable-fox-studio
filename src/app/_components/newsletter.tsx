'use client';

import { Button } from 'flowbite-react';
import { useRef, useState } from 'react';

import Recaptcha, { type RecaptchaHandle } from './recaptcha';
import { inputStyle } from '@/app/styles/formStyles';
import { customTheme } from '@/app/styles/themes';
import { subscribe } from '@/app/_lib/newsletterActions';
import type { Signup, SignupResult } from '@/app/_lib/signup';
import { useAction } from '@/app/hooks/useAction';

type Outcome = SignupResult | 'missing-captcha';

const resultMessages: Record<Outcome, string> = {
  'missing-captcha': 'Please complete the reCAPTCHA.',
  'captcha-rejected': 'The reCAPTCHA check failed. Please try again.',
  subscribed: 'Thanks for joining! You are on the list.',
  'already-subscribed': 'That email is already subscribed.',
  failed: 'Sorry, we could not sign you up. Please try again.',
};

const emptyFields: Signup = { firstName: '', lastName: '', email: '' };

export default function Newsletter() {
  // Controlled, so the form reset after an action keeps what was typed
  const [fields, setFields] = useState(emptyFields);

  const captcha = useRef<RecaptchaHandle>(null);

  const { outcome, pending, run } = useAction<Outcome>('failed');

  const signUp = async (formData: FormData): Promise<Outcome> => {
    const token = captcha.current?.getToken();
    if (!token) return 'missing-captcha';
    formData.set('recaptchaToken', token);

    try {
      const result = await subscribe(formData);
      if (result === 'subscribed' || result === 'already-subscribed') {
        setFields(emptyFields);
      }
      return result;
    } finally {
      // A token only works once, even if the request never arrived
      captcha.current?.reset();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFields({ ...fields, [e.target.name]: e.target.value });
  };

  return (
    <section className='bg-transparent text-white mb-20'>
      <div className='mx-auto max-w-screen-xl lg:py-8 lg:px-2'>
        <div className='mx-4 sm:mx-auto max-w-screen-md sm:text-center'>
          <h2 className='mb-6 text-3xl tracking-tight font-extrabold sm:text-4xl '>
            Join the studio newsletter
          </h2>
          <p className='mx-auto mb-2 max-w-2xl font-light md:mb-4 sm:text-xl '>
            Be the first to know when a collection is launched, be notified when
            a spot opens up on the commissions waiting list, and learn more
            about the behind the scenes in the studio!
          </p>
          <form action={(formData) => run(() => signUp(formData))}>
            <div className='items-center mx-auto mb-3 space-y-4 max-w-screen-sm sm:flex-col sm:space-y-0'>
              <div className='flex gap-4 p-4'>
                <label
                  htmlFor='firstName'
                  className='hidden'
                >
                  First Name
                </label>
                <input
                  type='text'
                  name='firstName'
                  value={fields.firstName}
                  onChange={handleChange}
                  id='firstName'
                  placeholder='First Name'
                  className={[inputStyle, 'w-full'].join(' ')}
                />
                <label
                  htmlFor='lastName'
                  className='hidden'
                >
                  Last Name
                </label>
                <input
                  type='text'
                  name='lastName'
                  value={fields.lastName}
                  onChange={handleChange}
                  id='lastName'
                  placeholder='Last Name'
                  className={[inputStyle, 'w-full'].join(' ')}
                />
              </div>
              <div className='relative w-full flex justify-center'>
                <label
                  htmlFor='email'
                  className='hidden mb-2 text-sm font-medium text-gray-300'
                >
                  Email address
                </label>

                <input
                  className={[inputStyle, 'max-w-xs w-full mx-auto'].join(' ')}
                  placeholder='Email address'
                  type='email'
                  name='email'
                  value={fields.email}
                  onChange={handleChange}
                  id='email'
                  required
                />
              </div>
              <Recaptcha
                ref={captcha}
                className='mx-auto mt-4'
              />
              <div className='flex justify-center items-center mt-4'>
                <Button
                  theme={customTheme.button}
                  color='alternative'
                  pill
                  disabled={pending}
                  type='submit'
                >
                  Join the club
                </Button>
              </div>
            </div>
            <p
              role='status'
              className='text-center text-lg'
            >
              {outcome && resultMessages[outcome]}
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
