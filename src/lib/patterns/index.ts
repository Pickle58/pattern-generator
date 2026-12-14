import { ParamValues, PatternDefinition, TileDimensions } from '../../types/pattern';
import { renderGrid, gridThumbnail } from './grid';
import { renderDots, dotsThumbnail } from './dots';
import { renderBricks, bricksThumbnail } from './bricks';
import { renderStripes, stripesThumbnail } from './stripes';
import { renderWaves, wavesThumbnail } from './waves';
import { renderTruchet, truchetThumbnail } from './truchet';
import { renderConfetti, confettiThumbnail } from './confetti';
import { renderHexagons, hexagonsTileSize, hexagonsThumbnail } from './hexagons';
import { renderNoise, noiseThumbnail } from './noise';
import { patternSchemas } from '../schemas';

function svgDataUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const patterns: Record<string, PatternDefinition> = {
  grid: {
    id: 'grid',
    name: 'Grid',
    description: 'Horizontal and vertical lines with adjustable spacing',
    thumbnail: svgDataUri(gridThumbnail),
    params: patternSchemas.grid,
    render: renderGrid,
  },
  dots: {
    id: 'dots',
    name: 'Dots',
    description: 'Circular dots in a grid with optional staggering',
    thumbnail: svgDataUri(dotsThumbnail),
    params: patternSchemas.dots,
    render: renderDots,
  },
  bricks: {
    id: 'bricks',
    name: 'Bricks',
    description: 'Offset rows of rectangles with an optional stagger',
    thumbnail: svgDataUri(bricksThumbnail),
    params: patternSchemas.bricks,
    render: renderBricks,
  },
  stripes: {
    id: 'stripes',
    name: 'Stripes',
    description: 'Diagonal stripes with adjustable width and gap',
    thumbnail: svgDataUri(stripesThumbnail),
    params: patternSchemas.stripes,
    render: renderStripes,
  },
  waves: {
    id: 'waves',
    name: 'Waves',
    description: 'Layered sine waves with configurable amplitude and frequency',
    thumbnail: svgDataUri(wavesThumbnail),
    params: patternSchemas.waves,
    render: renderWaves,
  },
  truchet: {
    id: 'truchet',
    name: 'Truchet',
    description: 'Quarter circles in a grid, joined at the cell edges',
    thumbnail: svgDataUri(truchetThumbnail),
    params: patternSchemas.truchet,
    render: renderTruchet,
  },
  confetti: {
    id: 'confetti',
    name: 'Confetti',
    description: 'Scattered dots from a fixed seed',
    thumbnail: svgDataUri(confettiThumbnail),
    params: patternSchemas.confetti,
    render: renderConfetti,
  },
  hexagons: {
    id: 'hexagons',
    name: 'Hexagons',
    description: 'Tessellating hexagons with stroke or fill',
    thumbnail: svgDataUri(hexagonsThumbnail),
    params: patternSchemas.hexagons,
    render: renderHexagons,
    getTileSize: hexagonsTileSize,
  },
  noise: {
    id: 'noise',
    name: 'Noise',
    description: 'Procedural noise texture using SVG filters',
    thumbnail: svgDataUri(noiseThumbnail),
    params: patternSchemas.noise,
    render: renderNoise,
  },
};

export const patternOrder = [
  'grid',
  'dots',
  'bricks',
  'stripes',
  'waves',
  'truchet',
  'confetti',
  'hexagons',
  'noise',
] as const;

export function getPattern(id: string): PatternDefinition | undefined {
  return patterns[id];
}

export function getPatternTileSize(
  patternId: string,
  params: ParamValues,
  tileSize: number
): TileDimensions {
  const custom = patterns[patternId]?.getTileSize?.(params);
  return custom ?? { width: tileSize, height: tileSize };
}

/**
 * Keep each share-link value only if its schema accepts it.
 * A bad value falls back to the default for that field.
 */
export function sanitizeParams(patternId: string, raw: unknown): Record<string, any> {
  const pattern = patterns[patternId];
  if (!pattern) return {};

  const fallback = pattern.params.parse({}) as Record<string, any>;
  const candidate = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const shape = pattern.params.shape as Record<string, any>;
  const clean: Record<string, any> = { ...fallback };

  for (const key of Object.keys(shape)) {
    if (!(key in candidate)) continue;
    const parsed = shape[key]?.safeParse(candidate[key]);
    clean[key] = parsed?.success ? parsed.data : fallback[key];
  }

  return clean;
}

export function getDefaultParams(patternId: string): Record<string, any> {
  const pattern = patterns[patternId];
  if (!pattern) return {};
  return pattern.params.parse({});
}
