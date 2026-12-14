'use client';

import { z } from 'zod';
import { Lock, LockOpen } from 'lucide-react';
import { Slider } from './ui/Slider';
import { ColorPicker } from './ui/ColorPicker';
import { Toggle } from './ui/Toggle';
import { NumberInput } from './ui/NumberInput';
import { getParamControlType, getParamRange, formatParamLabel } from '@/lib/utils';

interface ControlFieldProps {
  paramKey: string;
  schema: z.ZodTypeAny;
  value: string | number | boolean;
  onChange: (key: string, value: string | number | boolean) => void;
  /** Shown instead of the raw value, when the drawn value differs. */
  valueLabel?: string;
  /** True when Randomize must keep this value. */
  locked: boolean;
  onToggleLock: (key: string) => void;
}

export function ControlField({
  paramKey,
  schema,
  value,
  onChange,
  valueLabel,
  locked,
  onToggleLock,
}: ControlFieldProps) {
  const controlType = getParamControlType(schema);
  const label = formatParamLabel(paramKey);
  const range = getParamRange(schema);

  const lock = (
    <button
      type="button"
      onClick={() => onToggleLock(paramKey)}
      aria-pressed={locked}
      aria-label={`${locked ? 'Unlock' : 'Lock'} ${label}`}
      title={
        locked
          ? `Randomize keeps ${label.toLowerCase()}`
          : `Randomize changes ${label.toLowerCase()}`
      }
      className={`rounded p-1 transition-colors ${
        locked
          ? 'text-primary-600 dark:text-primary-400'
          : 'text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300'
      }`}
    >
      {locked ? <Lock className="h-3.5 w-3.5" /> : <LockOpen className="h-3.5 w-3.5" />}
    </button>
  );

  switch (controlType) {
    case 'slider':
      if (!range) return null;
      return (
        <Slider
          label={label}
          min={range.min}
          max={range.max}
          step={range.step}
          value={Number(value)}
          valueLabel={valueLabel}
          lock={lock}
          onChange={(e) => onChange(paramKey, Number(e.target.value))}
        />
      );
    case 'color':
      return (
        <ColorPicker
          label={label}
          value={String(value)}
          lock={lock}
          onChange={(next) => onChange(paramKey, next)}
        />
      );
    case 'toggle':
      return (
        <Toggle
          label={label}
          checked={Boolean(value)}
          lock={lock}
          onChange={(e) => onChange(paramKey, e.target.checked)}
        />
      );
    case 'text':
      return (
        <NumberInput
          label={label}
          value={String(value)}
          lock={lock}
          onChange={(e) => onChange(paramKey, e.target.value)}
        />
      );
    case 'number':
    default:
      return (
        <NumberInput
          label={label}
          min={range?.min}
          max={range?.max}
          step={range?.step}
          value={Number(value)}
          lock={lock}
          onChange={(e) => onChange(paramKey, Number(e.target.value))}
        />
      );
  }
}
