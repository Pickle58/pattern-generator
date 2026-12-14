/**
 * The spacing a square tile can draw without a shift at the seam.
 *
 * The tile holds a whole number of steps, so the drawn spacing is the tile
 * size divided by the nearest step count. A staggered grid also needs an even
 * count, or the last row and the first row get the same shift.
 */
export function snapSpacing(spacing: number, tileSize: number, evenCount = false): number {
  const wanted = Math.max(1, Math.round(tileSize / spacing));
  const count = evenCount ? Math.max(2, wanted + (wanted % 2)) : wanted;
  return tileSize / count;
}

/** The drawn spacing, rounded for display. */
export function formatSpacing(spacing: number, tileSize: number, evenCount = false): string {
  return String(Math.round(snapSpacing(spacing, tileSize, evenCount) * 10) / 10);
}
