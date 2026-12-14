const SQRT3 = Math.sqrt(3);

function round(value: number): number {
  return Math.round(value * 10) / 10;
}

export interface HexTile {
  width: number;
  height: number;
  d: string;
}

/**
 * Build one seamless tile of regular hexagons.
 *
 * A honeycomb repeats after two columns across and one row down, so the tile
 * is 2 * (1.5 * size + gap) wide and SQRT3 * size + gap tall. The hexagons keep
 * the radius the user picked, and the tile follows that radius.
 *
 * A regular hexagon only joins its neighbours at this one angle, so the tile
 * has no rotation control.
 */
export function hexTile(size: number, gap: number): HexTile {
  const radius = Math.max(1, size);
  const spacing = Math.max(0, gap);

  const stepX = 1.5 * radius + spacing;
  const stepY = SQRT3 * radius + spacing;

  const parts: string[] = [];

  // Columns -1 and 2 carry the shapes that cross the left and right edges.
  for (let col = -1; col <= 2; col++) {
    const columnOffset = ((col % 2) + 2) % 2 === 0 ? 0 : stepY / 2;

    for (let row = -1; row <= 1; row++) {
      const cx = col * stepX;
      const cy = row * stepY + columnOffset;

      const points: string[] = [];
      for (let i = 0; i < 6; i++) {
        const vertex = (Math.PI / 3) * i;
        points.push(`${round(cx + radius * Math.cos(vertex))},${round(cy + radius * Math.sin(vertex))}`);
      }
      parts.push(`M${points.join('L')}Z`);
    }
  }

  return { width: round(2 * stepX), height: round(stepY), d: parts.join('') };
}
