import { TruchetParams } from '../schemas';
import { snapSpacing } from './spacing';

const round = (value: number) => Math.round(value * 100) / 100;

export interface TruchetArc {
  /** Centre of the quarter circle, on a corner of the cell. */
  cx: number;
  cy: number;
  /** Half the cell, so the arc stays inside it. */
  r: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  /** 1 bends the arc into the cell, 0 bends it the other way. */
  sweep: 0 | 1;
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
 * A quarter circle around one corner of a cell, from the midpoint of one edge
 * to the midpoint of the next. It bends into the cell, so it stays inside its
 * own cell and the arc of the neighbour starts where it ends.
 */
function cornerArc(x: number, y: number, pitch: number, dx: number, dy: number): TruchetArc {
  const r = pitch / 2;
  const cx = x + dx * pitch;
  const cy = y + dy * pitch;
  // Toward the cell, along each axis.
  const ix = dx === 0 ? 1 : -1;
  const iy = dy === 0 ? 1 : -1;

  return {
    cx,
    cy,
    r,
    x1: cx + ix * r,
    y1: cy,
    x2: cx,
    y2: cy + iy * r,
    sweep: ix * iy > 0 ? 1 : 0,
  };
}

/**
 * The quarter circles of every cell.
 *
 * Each cell holds two arcs around opposite corners. Both pairs of corners use
 * the four edge midpoints, so the neighbours join whichever way the cells
 * fall, and the tile repeats as a plain block.
 */
export function truchetArcs(params: TruchetParams, tileSize: number): TruchetArc[] {
  const { cellSize, seed } = params;

  // The cell size must divide the tile, or the cells shift at the seam.
  const pitch = snapSpacing(cellSize, tileSize, false);
  const count = Math.round(tileSize / pitch);

  const arcs: TruchetArc[] = [];

  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      // One of the two pairs of opposite corners.
      const corners: Array<[number, number]> =
        cellValue(col, row, seed) < 0.5
          ? [
              [0, 0],
              [1, 1],
            ]
          : [
              [1, 0],
              [0, 1],
            ];

      for (const [dx, dy] of corners) {
        arcs.push(cornerArc(col * pitch, row * pitch, pitch, dx, dy));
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
        `M ${round(a.x1)} ${round(a.y1)} A ${round(a.r)} ${round(a.r)} 0 0 ${a.sweep} ${round(a.x2)} ${round(a.y2)}`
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
