'use client';

interface PageErrorProps {
  reset: () => void;
}

// Shown in place of a page that could not load
export default function PageError({ reset }: PageErrorProps) {
  return (
    <div className='min-h-screen text-white mx-auto w-full max-w-2xl p-4'>
      <div className='rounded-lg bg-black/75 p-4 text-center text-xl'>
        <p>This page could not be loaded. Please try again in a moment.</p>
        <button
          type='button'
          onClick={reset}
          className='mt-3 underline hover:cursor-pointer'
        >
          Try again
        </button>
      </div>
    </div>
  );
}
