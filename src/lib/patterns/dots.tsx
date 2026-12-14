import { DotsParams } from '../schemas';
import { snapSpacing } from './spacing';

export interface Dot {
  cx: number;
  cy: number;
}

/**
 * Every dot centre that can show inside the tile.
 *
 * The grid repeats every tile, so the dots of the neighbouring tiles are drawn
 * too. A dot that crosses an edge then shows both halves, and the repeat has
 * no part dots. The radius needs no special case: a dot is kept when its
 * circle reaches the tile.
 */
export function dotPositions(params: DotsParams, tileSize: number): Dot[] {
  const { radius, spacing, offsetX, offsetY, stagger } = params;

  // The spacing must divide the tile, or the dots shift at the seam.
  // A stagger also needs row pairs, or two rows line up at the seam.
  const step = snapSpacing(spacing, tileSize, stagger);
  const count = Math.round(tileSize / step);

  // The grid repeats every step, so only the part of an offset inside one step matters.
  const offsetCol = offsetX % step;
  const offsetRow = offsetY % step;

  const dots: Dot[] = [];

  for (let row = -1; row <= count; row++) {
    for (let col = -1; col <= count; col++) {
      const shift = stagger && Math.abs(row) % 2 === 1 ? step / 2 : 0;
      const cx = col * step + offsetCol + shift;
      const cy = row * step + offsetRow;

      if (cx + radius < 0 || cx - radius > tileSize) continue;
      if (cy + radius < 0 || cy - radius > tileSize) continue;

      dots.push({ cx, cy });
    }
  }

  return dots;
}

export function renderDots(params: DotsParams, tileSize: number): JSX.Element {
  const { radius, color } = params;

  return (
    <g>
      {dotPositions(params, tileSize).map(({ cx, cy }) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={radius} fill={color} />
      ))}
    </g>
  );
}

export const dotsThumbnail = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <rect width="64" height="64" fill="#1e3a8a"/>
  <circle cx="16" cy="16" r="6" fill="#3b82f6"/>
  <circle cx="48" cy="16" r="6" fill="#3b82f6"/>
  <circle cx="16" cy="48" r="6" fill="#3b82f6"/>
  <circle cx="48" cy="48" r="6" fill="#3b82f6"/>
  <circle cx="32" cy="32" r="6" fill="#3b82f6"/>
</svg>`;
