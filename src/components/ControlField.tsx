'use client';

import { z } from 'zod';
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
}

export function ControlField({ paramKey, schema, value, onChange, valueLabel }: ControlFieldProps) {
  const controlType = getParamControlType(schema);
  const label = formatParamLabel(paramKey);
  const range = getParamRange(schema);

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
          onChange={(e) => onChange(paramKey, Number(e.target.value))}
        />
      );
    case 'color':
      return (
        <ColorPicker
          label={label}
          value={String(value)}
          onChange={(next) => onChange(paramKey, next)}
        />
      );
    case 'toggle':
      return (
        <Toggle
          label={label}
          checked={Boolean(value)}
          onChange={(e) => onChange(paramKey, e.target.checked)}
        />
      );
    case 'text':
      return (
        <NumberInput
          label={label}
          value={String(value)}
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
          onChange={(e) => onChange(paramKey, Number(e.target.value))}
        />
      );
  }
}