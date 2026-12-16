import { getPatternTileSize } from './patterns';
import {
  TRANSPARENT_BACKGROUND,
  backgroundRect,
  isTransparent,
  normalizeBackground,
} from './background';
import { dotPositions } from './patterns/dots';
import type { BricksParams, ConfettiParams, DotsParams, TruchetParams } from './schemas';
import { hexTile } from './patterns/hexGeometry';
import { snapSpacing } from './patterns/spacing';
import { brickRects } from './patterns/bricks';
import { truchetPath } from './patterns/truchet';
import { confettiDots } from './patterns/confetti';
import { stripeBands } from './patterns/stripes';

export function optimizeSvg(svg: string): string {
  return svg
    .replace(/>\s+</g, '><')
    .replace(/\s{2,}/g, ' ')
    .replace(/<g>\s*<\/g>/g, '')
    .replace(/\s*\/>/g, '/>')
    .replace(/(-?\d+\.\d{3,})/g, (m) => String(Math.round(parseFloat(m) * 100) / 100))
    .trim();
}

export function generatePatternBody(
  patternId: string,
  params: Record<string, any>,
  tileSize: number
): string {
  switch (patternId) {
    case 'grid':
      return generateGridSvg(params, tileSize);
    case 'dots':
      return generateDotsSvg(params, tileSize);
    case 'bricks':
      return generateBricksSvg(params, tileSize);
    case 'stripes':
      return generateStripesSvg(params, tileSize);
    case 'truchet':
      return generateTruchetSvg(params, tileSize);
    case 'confetti':
      return generateConfettiSvg(params, tileSize);
    case 'waves':
      return generateWavesSvg(params, tileSize);
    case 'hexagons':
      return generateHexagonsSvg(params);
    case 'noise':
      return generateNoiseSvg(params, tileSize);
    default:
      return '';
  }
}

export function generatePatternSvg(
  patternId: string,
  params: Record<string, any>,
  tileSize: number,
  background = TRANSPARENT_BACKGROUND
): string {
  const { width, height } = getPatternTileSize(patternId, params, tileSize);
  const head = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`;
  return `${head}${backgroundRect(background, width, height)}${generatePatternBody(patternId, params, tileSize)}</svg>`;
}

/** The SVG people copy or download: generated, then minified. */
export function buildOptimizedSvg(
  patternId: string,
  params: Record<string, any>,
  tileSize: number,
  background = TRANSPARENT_BACKGROUND
): string {
  return optimizeSvg(generatePatternSvg(patternId, params, tileSize, background));
}

/** One image of the seamless tile repeated up to the wanted pixel size. */
export function generateTiledSvg(
  patternId: string,
  params: Record<string, any>,
  tileSize: number,
  pixelSize: number,
  background = TRANSPARENT_BACKGROUND
): string {
  const { width, height } = getPatternTileSize(patternId, params, tileSize);
  const body = generatePatternBody(patternId, params, tileSize);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${pixelSize}" height="${pixelSize}" viewBox="0 0 ${pixelSize} ${pixelSize}">${backgroundRect(background, pixelSize, pixelSize)}<defs><pattern id="png-tile" width="${width}" height="${height}" patternUnits="userSpaceOnUse">${body}</pattern></defs><rect width="${pixelSize}" height="${pixelSize}" fill="url(#png-tile)"/></svg>`;
}

function generateGridSvg(params: Record<string, any>, tileSize: number): string {
  const { spacing, strokeWidth, color, showHorizontal, showVertical } = params;
  // The spacing must divide the tile, or the grid shifts at the seam.
  const step = snapSpacing(spacing, tileSize);
  const count = Math.round(tileSize / step);
  const lines: string[] = [];

  if (showHorizontal) {
    for (let i = 0; i <= count; i++) {
      const y = i * step;
      lines.push(
        `<line x1="0" y1="${y}" x2="${tileSize}" y2="${y}" stroke="${color}" stroke-width="${strokeWidth}" vector-effect="non-scaling-stroke"/>`
      );
    }
  }

  if (showVertical) {
    for (let i = 0; i <= count; i++) {
      const x = i * step;
      lines.push(
        `<line x1="${x}" y1="0" x2="${x}" y2="${tileSize}" stroke="${color}" stroke-width="${strokeWidth}" vector-effect="non-scaling-stroke"/>`
      );
    }
  }

  return lines.join('');
}

function generateDotsSvg(params: Record<string, any>, tileSize: number): string {
  const { radius, color } = params;
  return dotPositions(params as DotsParams, tileSize)
    .map(({ cx, cy }) => `<circle cx="${cx}" cy="${cy}" r="${radius}" fill="${color}"/>`)
    .join('');
}

function generateConfettiSvg(params: Record<string, any>, tileSize: number): string {
  const { color } = params;
  const dots = confettiDots(params as ConfettiParams, tileSize).map(
    ({ x, y, r }) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`
  );

  return `<g>${dots.join('')}</g>`;
}

function generateTruchetSvg(params: Record<string, any>, tileSize: number): string {
  const { color, strokeWidth } = params;
  const d = truchetPath(params as TruchetParams, tileSize);

  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round"/>`;
}

function generateBricksSvg(params: Record<string, any>, tileSize: number): string {
  const { color } = params;
  const rects = brickRects(params as BricksParams, tileSize).map(
    ({ x, y, width, height }) =>
      `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${color}"/>`
  );

  return `<g>${rects.join('')}</g>`;
}

function generateStripesSvg(params: Record<string, any>, tileSize: number): string {
  const { width, gap, color, direction } = params;
  const { period, width: bandWidth, count, start, length } = stripeBands(tileSize, width, gap);
  const centre = tileSize / 2;
  const bands: string[] = [];

  for (let i = 0; i < count; i++) {
    bands.push(
      `<rect x="${start + i * period}" y="${start}" width="${bandWidth}" height="${length}" fill="${color}"/>`
    );
  }

  return `<g clip-path="url(#stripe-clip)"><defs><clipPath id="stripe-clip"><rect width="${tileSize}" height="${tileSize}"/></clipPath></defs><g transform="rotate(${direction ? 45 : -45} ${centre} ${centre})">${bands.join('')}</g></g>`;
}

function generateWavesSvg(params: Record<string, any>, tileSize: number): string {
  const { amplitude, frequency, phase, color, layers, strokeWidth } = params;
  const paths: string[] = [];

  for (let layer = 0; layer < layers; layer++) {
    // Whole waves per tile: a part wave cannot join at the seam.
    const cycles = Math.max(1, Math.round(frequency * (1 + layer * 0.3)));
    const layerPhase = phase + (layer * 360) / layers;
    const layerAmplitude = amplitude * (1 - layer * 0.15);
    const points: string[] = [];
    const phaseRad = (layerPhase * Math.PI) / 180;

    const resolution = Math.min(512, 48 * cycles);
    for (let i = 0; i <= resolution; i++) {
      const x = (i / resolution) * tileSize;
      const normalizedX = (x / tileSize) * cycles * Math.PI * 2;
      const y = tileSize / 2 + Math.sin(normalizedX + phaseRad) * layerAmplitude;
      points.push(`${x.toFixed(2)},${y.toFixed(2)}`);
    }

    const wave = `M ${points.join(' L ')}`;
    const fillOpacity = (0.15 / (layer + 1)).toFixed(3);
    const strokeOpacity = (0.6 / (layer + 1)).toFixed(3);

    paths.push(
      `<path d="${wave} L ${tileSize},${tileSize} L 0,${tileSize} Z" fill="${color}" fill-opacity="${fillOpacity}" stroke="none"/>`
    );
    paths.push(
      `<path d="${wave}" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-opacity="${strokeOpacity}" vector-effect="non-scaling-stroke"/>`
    );
  }
  return paths.join('');
}

function generateHexagonsSvg(params: Record<string, any>): string {
  const { size, strokeWidth, fill, color, gap } = params;
  const { d } = hexTile(size, gap);
  return `<path d="${d}" fill="${fill ? color : 'none'}" stroke="${color}" stroke-width="${strokeWidth}" vector-effect="non-scaling-stroke"/>`;
}

function generateNoiseSvg(params: Record<string, any>, tileSize: number): string {
  const { scale, octaves, threshold, color1, color2, seed } = params;
  const frequency = scale / tileSize;
  // A zero threshold would divide by zero and blank the filter.
  const safeThreshold = Math.min(1, Math.max(0.05, threshold));

  return `<defs>
    <filter id="noise-filter" x="0" y="0" width="1" height="1">
      <feTurbulence type="fractalNoise" baseFrequency="${frequency}" numOctaves="${octaves}" seed="${seed}" stitchTiles="stitch"/>
      <feColorMatrix type="matrix" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 ${1 / safeThreshold} ${-(1 - safeThreshold) / safeThreshold}"/>
    </filter>
    <linearGradient id="noise-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${color1}"/>
      <stop offset="100%" stop-color="${color2}"/>
    </linearGradient>
  </defs>
  <rect width="${tileSize}" height="${tileSize}" fill="url(#noise-gradient)" filter="url(#noise-filter)"/>`;
}

export function svgToDataUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function generateCssBackground(
  svg: string,
  background: string = TRANSPARENT_BACKGROUND
): string {
  const image = `background-image: url("${svgToDataUri(svg)}");`;
  const color = normalizeBackground(background);
  // The SVG already holds the colour. This line is a plain fallback for the page.
  return isTransparent(color) ? image : `${image}\nbackground-color: ${color};`;
}

/** Save text or a Blob under the given file name. */
export function downloadFile(content: BlobPart, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/** Draw an SVG string on a canvas and return a PNG blob. */
export function svgToPngBlob(
  svg: string,
  pixelWidth: number,
  pixelHeight: number = pixelWidth
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas is not available'));
        return;
      }
      ctx.drawImage(image, 0, 0, pixelWidth, pixelHeight);
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('PNG encoding failed'));
      }, 'image/png');
    };
    image.onerror = () => reject(new Error('SVG could not be drawn'));
    image.src = svgToDataUri(svg);
  });
}

/**
 * Put text on the clipboard, and say whether it got there.
 *
 * Some browsers and plain http pages have no clipboard object, and the call
 * can fail even when there is one. The old copy command is the fallback.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // A refused clipboard: try the old way.
    }
  }
  return copyWithSelection(text);
}

/** The old way: pick the text in a hidden box and copy the pick. */
function copyWithSelection(text: string): boolean {
  if (typeof document === 'undefined' || !document.body) return false;

  const box = document.createElement('textarea');
  box.value = text;
  box.setAttribute('readonly', '');
  box.style.position = 'fixed';
  box.style.top = '-1000px';
  box.style.opacity = '0';
  document.body.appendChild(box);

  let done = false;
  try {
    box.select();
    done = document.execCommand('copy');
  } catch {
    done = false;
  }

  document.body.removeChild(box);
  return done;
}
