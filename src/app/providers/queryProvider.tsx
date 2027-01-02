'use client';

import { QueryClientProvider } from '@tanstack/react-query';
import { ReactNode } from 'react';

import cartQueryClient from '@/app/_lib/queryClient';

interface QueryProviderProps {
  children: ReactNode;
}

export default function QueryProvider({ children }: QueryProviderProps) {
  return (
    <QueryClientProvider client={cartQueryClient}>
      {children}
    </QueryClientProvider>
  );
}
