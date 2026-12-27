'use client';

import { Button } from 'flowbite-react';
import Image from 'next/image';
import { useState, useTransition } from 'react';
import { v4 as uuid } from 'uuid';

import { PORTFOLIO_BUCKET } from '../_lib/portfolio';
import {
  addPortfolioImage,
  deletePortfolioImage,
  movePortfolioImage,
  updatePortfolioAlt,
} from '../_lib/portfolioActions';
import { resizeImage } from '../_lib/resizeImage';
import { customTheme } from '../styles/themes';
import type { PortfolioImage } from '../types';
import { supabase } from '../utils/supabase/client';

const inputStyle =
  'block w-full rounded-lg border border-gray-600 bg-gray-700 p-2.5 text-base text-white placeholder-gray-400';

async function upload(file: File, alt: string) {
  const resized = await resizeImage(file).catch(() => null);
  if (!resized)
    return { error: 'That file could not be read. Try a JPEG or PNG.' };

  const { blob, width, height } = resized;
  const path = `${uuid()}.jpg`;
  const bucket = supabase.storage.from(PORTFOLIO_BUCKET);

  // Straight to storage: Vercel rejects requests to the site over 4.5 MB
  const { error } = await bucket.upload(path, blob, {
    contentType: 'image/jpeg',
  });
  if (error) return { error: 'The upload failed. Please try again.' };

  const result = await addPortfolioImage({ path, alt, width, height });
  if (result.error) await bucket.remove([path]);
  return result;
}

function UploadForm() {
  const [file, setFile] = useState<File | null>(null);
  const [alt, setAlt] = useState('');
  const [message, setMessage] = useState('');
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!file) return;

    setMessage('');
    startTransition(async () => {
      try {
        const { error } = await upload(file, alt);
        if (error) return setMessage(error);
      } catch {
        // The save may have gone through before the connection dropped
        return setMessage(
          'Something went wrong. Check the list below before trying again.'
        );
      }
      form.reset();
      setFile(null);
      setAlt('');
      setMessage('Added to the portfolio.');
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className='space-y-4 rounded-lg bg-black/60 p-4'
    >
      <label className='block'>
        <span className='mb-2 block font-medium'>Artwork photo</span>
        <input
          type='file'
          accept='image/jpeg,image/png,image/webp'
          required
          className={`${inputStyle} cursor-pointer`}
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
      </label>

      <label className='block'>
        <span className='mb-2 block font-medium'>Description</span>
        <input
          value={alt}
          onChange={(e) => setAlt(e.target.value)}
          required
          className={inputStyle}
          placeholder='Painting of a red fox asleep in snow'
        />
        <span className='mt-1 block text-sm text-gray-300'>
          Say what is in the picture. Screen readers and search engines use it.
        </span>
      </label>

      <Button
        type='submit'
        color='alternative'
        theme={customTheme.button}
        pill
        disabled={isPending}
      >
        {isPending ? 'Uploading…' : 'Add to portfolio'}
      </Button>
      <p role='status'>{message}</p>
    </form>
  );
}

function ImageRow({
  image,
  isFirst,
  isLast,
}: {
  image: PortfolioImage;
  isFirst: boolean;
  isLast: boolean;
}) {
  const [alt, setAlt] = useState(image.alt);
  const [message, setMessage] = useState('');
  const [isPending, startTransition] = useTransition();

  const run = (action: () => Promise<{ error?: string }>, done = '') => {
    setMessage('');
    startTransition(async () => {
      const { error } = await action();
      setMessage(error ?? done);
    });
  };

  const buttonProps = {
    color: 'alternative',
    theme: customTheme.button,
    size: 'sm',
    pill: true,
  } as const;

  return (
    <li className='flex gap-4 rounded-lg bg-black/60 p-3'>
      <Image
        src={image.image_url}
        alt=''
        width={96}
        height={96}
        className='h-24 w-24 shrink-0 object-contain'
      />
      <div className='min-w-0 flex-1 space-y-2'>
        <input
          value={alt}
          onChange={(e) => setAlt(e.target.value)}
          className={inputStyle}
          aria-label='Description'
        />
        <div className='flex flex-wrap gap-2'>
          {alt !== image.alt && (
            <Button
              {...buttonProps}
              disabled={isPending}
              onClick={() => {
                // Match what is saved, so the button goes away
                setAlt(alt.trim());
                run(() => updatePortfolioAlt(image.id, alt), 'Saved.');
              }}
            >
              Save
            </Button>
          )}
          <Button
            {...buttonProps}
            disabled={isPending || isFirst}
            onClick={() => run(() => movePortfolioImage(image.id, 'earlier'))}
          >
            Move up
          </Button>
          <Button
            {...buttonProps}
            disabled={isPending || isLast}
            onClick={() => run(() => movePortfolioImage(image.id, 'later'))}
          >
            Move down
          </Button>
          <Button
            {...buttonProps}
            disabled={isPending}
            onClick={() => {
              if (confirm(`Delete "${image.alt}"? This can't be undone.`))
                run(() => deletePortfolioImage(image.id));
            }}
          >
            Delete
          </Button>
        </div>
        <p
          role='status'
          className='text-sm'
        >
          {message}
        </p>
      </div>
    </li>
  );
}

export default function PortfolioManager({
  images,
}: {
  images: PortfolioImage[];
}) {
  return (
    <div className='space-y-6'>
      <UploadForm />
      <ul className='space-y-3'>
        {images.map((image, i) => (
          <ImageRow
            key={image.id}
            image={image}
            isFirst={i === 0}
            isLast={i === images.length - 1}
          />
        ))}
      </ul>
    </div>
  );
}
