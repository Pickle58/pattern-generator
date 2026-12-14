'use client';

import { forwardRef, InputHTMLAttributes, ReactNode } from 'react';

interface NumberInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  min?: number;
  max?: number;
  step?: number;
  /** A small control shown at the end of the label row, such as a lock. */
  lock?: ReactNode;
}

export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(
  ({ className = '', label, min, max, step = 1, lock, ...props }, ref) => {
    return (
      <div className={`w-full ${className}`}>
        {label && (
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
            {lock}
          </div>
        )}
        <input
          ref={ref}
          type="number"
          min={min}
          max={max}
          step={step}
          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
          {...props}
        />
      </div>
    );
  }
);

NumberInput.displayName = 'NumberInput';
