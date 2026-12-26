'use client';

import { Button } from 'flowbite-react';
import { useActionState, useRef, useState } from 'react';
import { useFormStatus } from 'react-dom';

import Recaptcha, { type RecaptchaHandle } from './recaptcha';
import { customTheme } from '../styles/themes';
import { subscribe } from '../_lib/newsletterActions';
import type { Signup, SignupResult } from '../_lib/signup';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button
      theme={customTheme.button}
      color='alternative'
      pill
      disabled={pending}
      type='submit'
    >
      Join the club
    </Button>
  );
}

const inputStyle =
  'bg-white text-black p-3 border-1 border-[var(--main-brown)] rounded-lg focus:border-2 focus:border-[var(--main-brown)] focus:ring-1 focus:ring-[var(--main-brown)] outline-none';

type Outcome = SignupResult | 'missing-captcha';

const resultMessages: Record<Outcome, string> = {
  'missing-captcha': 'Please complete the reCAPTCHA.',
  'captcha-rejected': 'The reCAPTCHA check failed. Please try again.',
  subscribed: 'Thanks for joining! You are on the list.',
  'already-subscribed': 'That email is already subscribed.',
  failed: 'Sorry, we could not sign you up. Please try again.',
};

const emptyFields: Signup = { firstName: '', lastName: '', email: '' };

const Newsletter: React.FC = function () {
  // Controlled, so the form reset after an action keeps what was typed
  const [fields, setFields] = useState(emptyFields);

  const captcha = useRef<RecaptchaHandle>(null);

  const [result, formAction] = useActionState(
    async (_previous: Outcome | null, formData: FormData): Promise<Outcome> => {
      const token = captcha.current?.getToken();
      if (!token) return 'missing-captcha';
      formData.set('recaptchaToken', token);

      let outcome: SignupResult;
      try {
        outcome = await subscribe(null, formData);
      } catch {
        // The request itself failed, e.g. the visitor is offline
        outcome = 'failed';
      }
      captcha.current?.reset();
      if (outcome === 'subscribed' || outcome === 'already-subscribed') {
        setFields(emptyFields);
      }
      return outcome;
    },
    null
  );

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
          <form action={formAction}>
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
                <SubmitButton />
              </div>
            </div>
            <p
              role='status'
              className='text-center text-lg'
            >
              {result && resultMessages[result]}
            </p>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Newsletter;
