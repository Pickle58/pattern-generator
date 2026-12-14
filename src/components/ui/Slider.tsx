'use client';

import { forwardRef, InputHTMLAttributes } from 'react';

interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  min: number;
  max: number;
  step?: number;
  valueLabel?: string;
}

export const Slider = forwardRef<HTMLInputElement, SliderProps>(
  ({ className = '', label, min, max, step = 1, valueLabel, ...props }, ref) => {
    return (
      <div className={`w-full ${className}`}>
        {label && (
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
            <span className="rounded bg-gray-100 px-1.5 py-0.5 text-xs font-mono text-gray-600 dark:bg-gray-800 dark:text-gray-300">
              {valueLabel ?? String(props.value)}
            </span>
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