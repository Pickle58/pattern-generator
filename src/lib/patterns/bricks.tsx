import { BricksParams } from '../schemas';
import { snapSpacing } from './spacing';

export interface Brick {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Every brick that shows inside the tile.
 *
 * Both pitches divide the tile, so the rows and the columns repeat without a
 * shift. A stagger needs an even number of rows, the same rule as the dots, or
 * the last row and the first row get the same shift.
 *
 * A staggered brick starts half a pitch in, so the last brick of a row passes
 * the right edge. Its other half is drawn on the left edge, and the repeat has
 * no part bricks.
 */
export function brickRects(params: BricksParams, tileSize: number): Brick[] {
  const { brickWidth, brickHeight, gap, stagger } = params;

  const pitchX = snapSpacing(brickWidth + gap, tileSize, false);
  const pitchY = snapSpacing(brickHeight + gap, tileSize, stagger);
  // A gap wider than the pitch would make a brick that cannot show.
  const width = Math.max(0.5, pitchX - gap);
  const height = Math.max(0.5, pitchY - gap);

  const cols = Math.round(tileSize / pitchX);
  const rows = Math.round(tileSize / pitchY);

  const bricks: Brick[] = [];

  for (let row = 0; row < rows; row++) {
    const shift = stagger && row % 2 === 1 ? pitchX / 2 : 0;

    for (let col = 0; col < cols; col++) {
      const x = col * pitchX + shift;
      const y = row * pitchY;

      bricks.push({ x, y, width, height });

      if (x + width > tileSize) {
        bricks.push({ x: x - tileSize, y, width, height });
      }
    }
  }

  return bricks;
}

export function renderBricks(params: BricksParams, tileSize: number): JSX.Element {
  const { color } = params;

  return (
    <g>
      {brickRects(params, tileSize).map(({ x, y, width, height }) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={width} height={height} fill={color} />
      ))}
    </g>
  );
}

export const bricksThumbnail = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <rect width="64" height="64" fill="#1e3a8a"/>
  <rect x="0" y="4" width="30" height="12" fill="#3b82f6"/>
  <rect x="34" y="4" width="30" height="12" fill="#3b82f6"/>
  <rect x="-16" y="20" width="30" height="12" fill="#3b82f6"/>
  <rect x="18" y="20" width="30" height="12" fill="#3b82f6"/>
  <rect x="52" y="20" width="30" height="12" fill="#3b82f6"/>
  <rect x="0" y="36" width="30" height="12" fill="#3b82f6"/>
  <rect x="34" y="36" width="30" height="12" fill="#3b82f6"/>
  <rect x="-16" y="52" width="30" height="12" fill="#3b82f6"/>
  <rect x="18" y="52" width="30" height="12" fill="#3b82f6"/>
  <rect x="52" y="52" width="30" height="12" fill="#3b82f6"/>
</svg>`;
