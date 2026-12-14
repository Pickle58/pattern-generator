/** The square tile sizes the app offers. */
export const TILE_SIZES = [64, 128, 256, 512] as const;

export const DEFAULT_TILE_SIZE = 128;

/** A tile size the app can draw, or null for a value it cannot. */
export function readTileSize(value: unknown): number | null {
  const size = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  return typeof size === 'number' && (TILE_SIZES as readonly number[]).includes(size) ? size : null;
}

/** A tile size the app can draw. Anything else becomes the default. */
export function normalizeTileSize(value: unknown): number {
  return readTileSize(value) ?? DEFAULT_TILE_SIZE;
}
