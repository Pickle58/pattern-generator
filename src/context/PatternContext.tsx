'use client';

import { createContext, useContext, ReactNode } from 'react';
import { usePatternState } from '@/hooks/usePatternState';

type PatternContextValue = ReturnType<typeof usePatternState>;

const PatternContext = createContext<PatternContextValue | undefined>(undefined);

export function PatternProvider({ children }: { children: ReactNode }) {
  const value = usePatternState();
  return <PatternContext.Provider value={value}>{children}</PatternContext.Provider>;
}

export function usePatternContext() {
  const context = useContext(PatternContext);
  if (!context) {
    throw new Error('usePatternContext must be used within a PatternProvider');
  }
  return context;
}