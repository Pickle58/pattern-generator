import { patternSchemas } from './schemas';

function getDef(zodType: any): any {
  let def: any = (zodType as any)?._def ?? {};
  while (
    (def.typeName === 'ZodDefault' ||
      def.typeName === 'ZodOptional' ||
      def.typeName === 'ZodEffects') &&
    def.innerType
  ) {
    def = def.innerType._def ?? {};
  }
  return def;
}

export function randomizeParams(patternId: string): Record<string, any> {
  const schema = patternSchemas[patternId as keyof typeof patternSchemas];
  if (!schema) return {};

  const shape = (schema as any).shape as Record<string, any>;
  const result: Record<string, any> = {};

  for (const [key, zodType] of Object.entries(shape)) {
    const def = getDef(zodType);

    switch (def.typeName) {
      case 'ZodNumber': {
        let min = 0;
        let max = 100;
        let step = 1;
        for (const check of def.checks || []) {
          if (check.kind === 'min') min = check.value;
          if (check.kind === 'max') max = check.value;
          if (check.kind === 'multipleOf') step = check.value;
        }
        const raw = Math.random() * (max - min) + min;
        const rounded = Math.round(raw / step) * step;
        result[key] = Number(Math.min(max, Math.max(min, rounded)).toFixed(2));
        break;
      }
      case 'ZodBoolean': {
        result[key] = Math.random() > 0.5;
        break;
      }
      case 'ZodString': {
        const checks = def.checks || [];
        const isColor = checks.some(
          (c: any) => c.kind === 'regex' && String(c.regex).includes('0-9A-F')
        );
        result[key] = isColor
          ? `#${Math.floor(Math.random() * 0xffffff)
              .toString(16)
              .padStart(6, '0')}`
          : 'default';
        break;
      }
      default: {
        const defaultValue = typeof def.defaultValue === 'function' ? def.defaultValue() : null;
        result[key] = defaultValue ?? null;
      }
    }
  }

  fixVisibility(result);

  return result;
}

/**
 * A pattern with Fill off and no stroke is invisible. Raise the stroke, or turn
 * Fill on when the stroke is locked. When both are locked, keep the choice the
 * user made.
 */
export function fixVisibility(params: Record<string, any>, locked: string[] = []): void {
  if (!('fill' in params) || params.fill !== false) return;
  if (typeof params.strokeWidth !== 'number' || params.strokeWidth >= 0.5) return;

  if (locked.includes('strokeWidth')) {
    if (!locked.includes('fill')) params.fill = true;
    return;
  }

  params.strokeWidth = 0.5;
}

export function getParamControlType(
  zodType: any
): 'slider' | 'color' | 'text' | 'toggle' | 'number' {
  const def = getDef(zodType);

  if (def.typeName === 'ZodBoolean') return 'toggle';

  if (def.typeName === 'ZodString') {
    const checks = def.checks || [];
    const isColor = checks.some(
      (c: any) => c.kind === 'regex' && String(c.regex).includes('0-9A-F')
    );
    return isColor ? 'color' : 'text';
  }

  if (def.typeName === 'ZodNumber') {
    const checks = def.checks || [];
    const hasMinMax = checks.some((c: any) => c.kind === 'min' || c.kind === 'max');
    return hasMinMax ? 'slider' : 'number';
  }

  return 'number';
}

export function getParamRange(zodType: any): { min: number; max: number; step: number } | null {
  const def = getDef(zodType);
  if (def.typeName !== 'ZodNumber') return null;

  let min = 0;
  let max = 100;
  let step: number | null = null;

  for (const check of def.checks || []) {
    if (check.kind === 'min') min = check.value;
    if (check.kind === 'max') max = check.value;
    if (check.kind === 'multipleOf') step = check.value;
  }

  if (step === null) {
    const span = max - min;
    const integerBounds = Number.isInteger(min) && Number.isInteger(max);
    if (integerBounds && span > 2) step = 1;
    else if (span <= 2) step = 0.01;
    else step = 0.1;
  }

  return { min, max, step };
}

/**
 * Labels for keys whose name does not say what the control does. A toggle label
 * must say what a ticked box means, not only the name of the setting.
 */
const PARAM_LABELS: Record<string, string> = {
  direction: 'Upward slant',
};

export function formatParamLabel(key: string): string {
  if (PARAM_LABELS[key]) return PARAM_LABELS[key];

  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (str) => str.toUpperCase())
    .trim();
}
