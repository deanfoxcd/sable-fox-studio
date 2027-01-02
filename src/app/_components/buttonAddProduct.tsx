'use client';

import { Button } from 'flowbite-react';
import { redirect } from 'next/navigation';

import { customTheme } from '@/app/styles/themes';

export default function AddProductButton() {
  return (
    <Button
      color='alternative'
      pill
      theme={customTheme.button}
      onClick={() => redirect('/admin/products/add-product')}
    >
      Add Product
    </Button>
  );
}
