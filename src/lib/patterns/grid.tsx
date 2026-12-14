import { GridParams } from '../schemas';
import { snapSpacing } from './spacing';

export function renderGrid(params: GridParams, tileSize: number): JSX.Element {
  const { spacing, strokeWidth, color, showHorizontal, showVertical } = params;

  // The spacing must divide the tile, or the grid shifts at the seam.
  const step = snapSpacing(spacing, tileSize);
  const count = Math.round(tileSize / step);

  const lines: JSX.Element[] = [];

  if (showHorizontal) {
    for (let i = 0; i <= count; i++) {
      const y = i * step;
      lines.push(
        <line
          key={`h-${i}`}
          x1={0}
          y1={y}
          x2={tileSize}
          y2={y}
          stroke={color}
          strokeWidth={strokeWidth}
          vectorEffect="non-scaling-stroke"
        />
      );
    }
  }

  if (showVertical) {
    for (let i = 0; i <= count; i++) {
      const x = i * step;
      lines.push(
        <line
          key={`v-${i}`}
          x1={x}
          y1={0}
          x2={x}
          y2={tileSize}
          stroke={color}
          strokeWidth={strokeWidth}
          vectorEffect="non-scaling-stroke"
        />
      );
    }
  }

  return <g>{lines}</g>;
}

export const gridThumbnail = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <rect width="64" height="64" fill="#1e3a8a"/>
  <line x1="0" y1="16" x2="64" y2="16" stroke="#3b82f6" stroke-width="2"/>
  <line x1="0" y1="32" x2="64" y2="32" stroke="#3b82f6" stroke-width="2"/>
  <line x1="0" y1="48" x2="64" y2="48" stroke="#3b82f6" stroke-width="2"/>
  <line x1="16" y1="0" x2="16" y2="64" stroke="#3b82f6" stroke-width="2"/>
  <line x1="32" y1="0" x2="32" y2="64" stroke="#3b82f6" stroke-width="2"/>
  <line x1="48" y1="0" x2="48" y2="64" stroke="#3b82f6" stroke-width="2"/>
</svg>`;
