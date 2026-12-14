'use client';

import { forwardRef, InputHTMLAttributes, ReactNode } from 'react';

interface ToggleProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  /** A small control shown at the end of the row, such as a lock. */
  lock?: ReactNode;
}

export const Toggle = forwardRef<HTMLInputElement, ToggleProps>(
  ({ className = '', label, lock, ...props }, ref) => {
    return (
      <div className={`flex items-center justify-between gap-2 ${className}`}>
        <label className="flex cursor-pointer items-center gap-3">
          <span className="relative flex items-center">
            <input
              ref={ref}
              type="checkbox"
              className="peer h-5 w-5 cursor-pointer appearance-none rounded border border-gray-300 bg-white checked:border-primary-600 checked:bg-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:border-gray-600 dark:bg-gray-800"
              {...props}
            />
            <svg
              className="pointer-events-none absolute left-0.5 top-0.5 h-4 w-4 text-white opacity-0 peer-checked:opacity-100"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="3"
                d="M5 13l4 4L19 7"
              />
            </svg>
          </span>
          {label && (
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</span>
          )}
        </label>
        {lock}
      </div>
    );
  }
);

Toggle.displayName = 'Toggle';
