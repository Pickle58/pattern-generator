'use client';

import { ReactNode } from 'react';
import { PatternProvider } from '@/context/PatternContext';

export function Providers({ children }: { children: ReactNode }) {
  return <PatternProvider>{children}</PatternProvider>;
}