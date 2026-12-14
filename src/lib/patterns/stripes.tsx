import { StripesParams } from '../schemas';

const round = (value: number) => Math.round(value * 100) / 100;

export interface StripeBands {
  /** Distance between the same edge of two stripes, in pixels. */
  period: number;
  /** Drawn stripe width, in pixels. */
  width: number;
  /** How many bands are drawn, enough to cover the tile. */
  count: number;
  /** Where the first band starts, in the rotated frame. */
  start: number;
  /** How long each band is, enough to cross the tile. */
  length: number;
  /** The tile's length along the stripe normal. */
  span: number;
  /** The tile's diagonal, which the bands must cover. */
  diagonal: number;
}

/**
 * The stripe geometry for one tile.
 *
 * The stripes run at 45 degrees, so the tile's width along the stripe normal is
 * `tileSize / sqrt(2)`. A shift of the tile by one tile size moves the stripes
 * by exactly that length, so the period must divide it. The period is snapped
 * to the nearest such value, which keeps the repeat seamless.
 */
export function stripeBands(tileSize: number, width: number, gap: number): StripeBands {
  const span = tileSize / Math.SQRT2;
  const wanted = Math.max(1, width + gap);
  const periods = Math.max(1, Math.round(span / wanted));
  const period = span / periods;
  const bandWidth = Math.min(period, Math.max(0.5, width));
  const diagonal = tileSize * Math.SQRT2;
  const count = Math.ceil(diagonal / period) + 2;
  // The rotated tile reaches half a diagonal each way from its centre, so the
  // bands must start there and not at the origin.
  const start = tileSize / 2 - diagonal / 2;

  return { period, width: bandWidth, count, start, length: diagonal, span, diagonal };
}

export function renderStripes(params: StripesParams, tileSize: number): JSX.Element {
  const { width, gap, color, direction } = params;
  const { period, width: bandWidth, count, start, length } = stripeBands(tileSize, width, gap);
  const centre = tileSize / 2;

  const bands: JSX.Element[] = [];
  for (let i = 0; i < count; i++) {
    bands.push(
      <rect
        key={i}
        x={round(start + i * period)}
        y={round(start)}
        width={round(bandWidth)}
        height={round(length)}
        fill={color}
      />
    );
  }

  return (
    <g clipPath="url(#stripe-clip)">
      <defs>
        <clipPath id="stripe-clip">
          <rect width={tileSize} height={tileSize} />
        </clipPath>
      </defs>
      <g transform={`rotate(${direction ? 45 : -45} ${centre} ${centre})`}>{bands}</g>
    </g>
  );
}

export const stripesThumbnail = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <defs>
    <clipPath id="s"><rect width="64" height="64"/></clipPath>
  </defs>
  <rect width="64" height="64" fill="#1e3a8a"/>
  <g clip-path="url(#s)">
    <g transform="rotate(45 32 32)">
      <rect x="-24" y="-24" width="10" height="112" fill="#3b82f6"/>
      <rect x="-8" y="-24" width="10" height="112" fill="#3b82f6"/>
      <rect x="8" y="-24" width="10" height="112" fill="#3b82f6"/>
      <rect x="24" y="-24" width="10" height="112" fill="#3b82f6"/>
    </g>
  </g>
</svg>`;
