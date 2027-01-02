'use client';

import { QueryClientProvider } from '@tanstack/react-query';
import { ReactNode } from 'react';

import cartQueryClient from '@/app/_lib/queryClient';

interface QueryProviderWrapperProps {
  children: ReactNode;
}

export default function QueryProviderWrapper({
  children,
}: QueryProviderWrapperProps) {
  return (
    <QueryClientProvider client={cartQueryClient}>
      {children}
    </QueryClientProvider>
  );
}
