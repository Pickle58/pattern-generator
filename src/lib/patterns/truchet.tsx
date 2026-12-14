import { TruchetParams } from '../schemas';
import { snapSpacing } from './spacing';

const round = (value: number) => Math.round(value * 100) / 100;

export interface TruchetArc {
  /** Centre of the quarter circle, on a corner of the cell. */
  cx: number;
  cy: number;
  /** Radius: half the cell, so the arc stays inside it. */
  r: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

/**
 * A fixed number for one cell, between 0 and 1.
 *
 * The cell's place and the seed give the number, so the same settings always
 * draw the same picture. A new seed gives a new one.
 */
export function cellValue(col: number, row: number, seed: number): number {
  let h = (col * 374761393 + row * 668265263 + seed * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h = h ^ (h >>> 16);
  return (h >>> 0) / 4294967296;
}

/**
 * The quarter circles of every cell.
 *
 * Each cell holds two arcs, and the two ways to place them both end on the four
 * edge midpoints. The neighbours use the same midpoints, so the arcs join
 * whichever way the cells fall. The arcs never leave their cell, so the tile
 * needs no wrap and repeats as a plain block.
 */
export function truchetArcs(params: TruchetParams, tileSize: number): TruchetArc[] {
  const { size, seed } = params;

  // The cell size must divide the tile, or the cells shift at the seam.
  const pitch = snapSpacing(size, tileSize, false);
  const count = Math.round(tileSize / pitch);
  const r = pitch / 2;

  const arcs: TruchetArc[] = [];

  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      const x = col * pitch;
      const y = row * pitch;

      if (cellValue(col, row, seed) < 0.5) {
        // Arc around the top left corner, and around the bottom right corner.
        arcs.push({ cx: x, cy: y, r, x1: x + r, y1: y, x2: x, y2: y + r });
        arcs.push({
          cx: x + pitch,
          cy: y + pitch,
          r,
          x1: x + r,
          y1: y + pitch,
          x2: x + pitch,
          y2: y + r,
        });
      } else {
        // Arc around the top right corner, and around the bottom left corner.
        arcs.push({ cx: x + pitch, cy: y, r, x1: x + pitch, y1: y + r, x2: x + r, y2: y });
        arcs.push({ cx: x, cy: y + pitch, r, x1: x, y1: y + r, x2: x + r, y2: y + pitch });
      }
    }
  }

  return arcs;
}

/** Every arc as one SVG path. Both the preview and the export use this. */
export function truchetPath(params: TruchetParams, tileSize: number): string {
  return truchetArcs(params, tileSize)
    .map(
      (a) =>
        `M ${round(a.x1)} ${round(a.y1)} A ${round(a.r)} ${round(a.r)} 0 0 1 ${round(a.x2)} ${round(a.y2)}`
    )
    .join(' ');
}

export function renderTruchet(params: TruchetParams, tileSize: number): JSX.Element {
  return (
    <path
      d={truchetPath(params, tileSize)}
      fill="none"
      stroke={params.color}
      strokeWidth={params.strokeWidth}
      strokeLinecap="round"
    />
  );
}

export const truchetThumbnail = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <rect width="64" height="64" fill="#1e3a8a"/>
  <path d="M 16 0 A 16 16 0 0 1 0 16 M 48 32 A 16 16 0 0 1 32 48 M 32 0 A 16 16 0 0 1 48 16 M 64 16 A 16 16 0 0 1 48 32 M 16 32 A 16 16 0 0 1 0 48 M 32 32 A 16 16 0 0 1 48 48 M 16 64 A 16 16 0 0 1 0 48 M 64 48 A 16 16 0 0 1 48 64" stroke="#3b82f6" stroke-width="3" stroke-linecap="round"/>
</svg>`;
