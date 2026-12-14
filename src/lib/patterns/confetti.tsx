import { ConfettiParams } from '../schemas';
import { seededRandom } from '../random';

export interface ConfettiDot {
  x: number;
  y: number;
  r: number;
}

/**
 * The dots of one tile.
 *
 * The seed gives every dot its place, so the tile looks the same on every visit
 * and in every export. A dot that reaches an edge is drawn on the edge opposite
 * too, so the repeat has no cut dots.
 */
export function confettiDots(params: ConfettiParams, tileSize: number): ConfettiDot[] {
  const { count, radius, seed } = params;
  const random = seededRandom(seed);
  const dots: ConfettiDot[] = [];

  for (let i = 0; i < count; i++) {
    const x = random() * tileSize;
    const y = random() * tileSize;

    dots.push({ x, y, r: radius });

    if (x - radius < 0) dots.push({ x: x + tileSize, y, r: radius });
    if (x + radius > tileSize) dots.push({ x: x - tileSize, y, r: radius });

    if (y - radius < 0) dots.push({ x, y: y + tileSize, r: radius });
    if (y + radius > tileSize) dots.push({ x, y: y - tileSize, r: radius });
  }

  return dots;
}

export function renderConfetti(params: ConfettiParams, tileSize: number): JSX.Element {
  return (
    <g>
      {confettiDots(params, tileSize).map(({ x, y, r }, i) => (
        <circle key={i} cx={x} cy={y} r={r} fill={params.color} />
      ))}
    </g>
  );
}

export const confettiThumbnail = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <rect width="64" height="64" fill="#1e3a8a"/>
  <circle cx="10" cy="12" r="3" fill="#3b82f6"/>
  <circle cx="27" cy="7" r="3" fill="#60a5fa"/>
  <circle cx="45" cy="16" r="3" fill="#3b82f6"/>
  <circle cx="58" cy="9" r="3" fill="#93c5fd"/>
  <circle cx="18" cy="29" r="3" fill="#60a5fa"/>
  <circle cx="36" cy="27" r="3" fill="#3b82f6"/>
  <circle cx="52" cy="34" r="3" fill="#60a5fa"/>
  <circle cx="8" cy="44" r="3" fill="#3b82f6"/>
  <circle cx="25" cy="49" r="3" fill="#93c5fd"/>
  <circle cx="41" cy="45" r="3" fill="#3b82f6"/>
  <circle cx="57" cy="52" r="3" fill="#60a5fa"/>
  <circle cx="31" cy="61" r="3" fill="#3b82f6"/>
</svg>`;
