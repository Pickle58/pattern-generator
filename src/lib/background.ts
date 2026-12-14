/** The default: no colour, so the pattern stays see-through. */
export const TRANSPARENT_BACKGROUND = 'transparent';

/** Colour to use when the user turns transparency off. */
export const DEFAULT_BACKGROUND_COLOR = '#ffffff';

const HEX_COLOR = /^#[0-9A-Fa-f]{6}$/;

/**
 * Keep only a colour we can put in an SVG, or `transparent`.
 * Any other value becomes `transparent`, so a bad value can never join the SVG.
 */
export function normalizeBackground(value: unknown): string {
  return typeof value === 'string' && HEX_COLOR.test(value) ? value : TRANSPARENT_BACKGROUND;
}

/**
 * The colour a share link asks for, or null when it sets none.
 * A bad value is ignored, so the saved setting stays.
 */
export function readBackgroundParam(value: string | null): string | null {
  return value && HEX_COLOR.test(value) ? value : null;
}

export function isTransparent(background: string): boolean {
  return background === TRANSPARENT_BACKGROUND;
}

/** A full-size rect to sit behind the pattern. Empty when transparent. */
export function backgroundRect(background: string, width: number, height: number): string {
  const color = normalizeBackground(background);
  if (isTransparent(color)) return '';
  return `<rect width="${width}" height="${height}" fill="${color}"/>`;
}
