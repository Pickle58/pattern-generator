'use client';

import { forwardRef, InputHTMLAttributes } from 'react';

interface ColorPickerProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'> {
  label?: string;
  value: string;
  onChange: (value: string) => void;
}

export const ColorPicker = forwardRef<HTMLInputElement, ColorPickerProps>(
  ({ className = '', label, value, onChange, ...props }, ref) => {
    return (
      <div className={`w-full ${className}`}>
        {label && (
          <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
            {label}
          </label>
        )}
        <div className="flex items-center gap-2">
          <input
            ref={ref}
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="h-10 w-10 cursor-pointer rounded-lg border border-gray-300 dark:border-gray-600"
            {...props}
          />
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="flex-1 rounded-lg border border-gray-300 bg-gray-100 px-3 py-2 font-mono text-sm text-gray-900 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
            placeholder="#RRGGBB"
            maxLength={7}
          />
        </div>
      </div>
    );
  }
);

ColorPicker.displayName = 'ColorPicker';