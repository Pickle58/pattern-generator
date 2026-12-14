'use client';

import { forwardRef, InputHTMLAttributes, ReactNode } from 'react';

interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  min: number;
  max: number;
  step?: number;
  valueLabel?: string;
  /** A small control shown at the end of the label row, such as a lock. */
  lock?: ReactNode;
}

export const Slider = forwardRef<HTMLInputElement, SliderProps>(
  ({ className = '', label, min, max, step = 1, valueLabel, lock, ...props }, ref) => {
    return (
      <div className={`w-full ${className}`}>
        {label && (
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
            <div className="flex items-center gap-1.5">
              <span className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                {valueLabel ?? String(props.value)}
              </span>
              {lock}
            </div>
          </div>
        )}
        <input
          ref={ref}
          type="range"
          min={min}
          max={max}
          step={step}
          className="w-full cursor-pointer accent-primary-600"
          {...props}
        />
      </div>
    );
  }
);

Slider.displayName = 'Slider';
