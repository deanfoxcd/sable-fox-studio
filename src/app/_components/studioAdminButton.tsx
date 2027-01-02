'use client';

import { Button } from 'flowbite-react';
import Link from 'next/link';

import { customTheme } from '@/app/styles/themes';

export default function StudioAdminButton() {
  return (
    <div>
      <Button
        as={Link}
        href='/admin'
        theme={customTheme.button}
        color='alternative'
        pill
        className='p-6'
      >
        Go to studio admin
      </Button>
    </div>
  );
}
