/**
 * Draw `public/preview.png`, the picture a chat app shows for a share link,
 * `public/preview-<id>.png`, one card for each pattern, and
 * `public/apple-touch-icon.png`, the home-screen icon on an iPhone.
 *
 * Each pattern card uses the app's own SVG code, so the card matches the
 * pattern in the tool. The subline is the page description, so the picture and
 * the share tags always say the same words. The app mark matches the tab icon.
 * Run `npm run build:preview` after a change here, and commit the new files
 * with it.
 */
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { generatePatternBody } from '../src/lib/export';
import { getPatternTileSize, patternOrder, patterns } from '../src/lib/patterns';
import { truchetPath } from '../src/lib/patterns/truchet';
import { SITE_DESCRIPTION } from '../src/lib/siteText';

// The card size that chat apps ask for.
const WIDTH = 1200;
const HEIGHT = 630;

// The home-screen icon size that iOS asks for.
const ICON_SIZE = 180;

// The sample pattern of the default card.
const CELL = 60;
const SEED = 7;
const LINE = '#60a5fa';
const STROKE = 5;

// The flat panel that carries the words. A gradient would make the file big.
const PANEL = 700;
const BACKGROUND = '#0f172a';
const EDGE = '#3b82f6';
const HEADLINE = '#f8fafc';
const SUBLINE = '#93c5fd';
const FONT = 'Arial, Helvetica, sans-serif';

// The app mark, as in public/favicon.svg: a blue square that holds a white grid.
const MARK_COLOR = '#3b82f6';
const MARK_X = 72;
const MARK_Y = 60;
const MARK_SIZE = 64;

const SHORT_ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;' };
const escapeXml = (text: string): string => text.replace(/[&<>]/g, (c) => SHORT_ESCAPES[c]);

/**
 * The app mark at a place and size on the card.
 * It is the same drawing as public/favicon.svg, on a 32 unit grid.
 */
function appMark(x: number, y: number, size: number, rounded = 6): string {
  const scale = size / 32;
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <rect width="32" height="32" rx="${rounded}" fill="${MARK_COLOR}"/>
    <path d="M8 8h16v16H8z" stroke="white" stroke-width="2" fill="none"/>
    <path d="M8 16h16" stroke="white" stroke-width="2"/>
    <path d="M16 8v16" stroke="white" stroke-width="2"/>
  </g>`;
}

/** Break the words into lines that fit the panel. */
function wrap(text: string, most = 30): string[] {
  const lines: string[] = [];
  let line = '';

  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && next.length > most) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);

  return lines;
}

const sublines = wrap(SITE_DESCRIPTION);

/** The card picture, with one drawing and a headline of its own. */
function cardSvg(drawing: string, headlineLines: string[]): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <rect width="${WIDTH}" height="${HEIGHT}" fill="${BACKGROUND}"/>
  ${drawing}
  <rect x="0" y="0" width="${PANEL}" height="${HEIGHT}" fill="${BACKGROUND}"/>
  <rect x="${PANEL}" y="0" width="6" height="${HEIGHT}" fill="${EDGE}"/>
  ${appMark(MARK_X, MARK_Y, MARK_SIZE)}
  ${headlineLines
    .map(
      (line, i) =>
        `<text x="72" y="${250 + i * 86}" font-family="${FONT}" font-size="72" font-weight="bold" fill="${HEADLINE}">${escapeXml(line)}</text>`
    )
    .join('\n  ')}
  ${sublines
    .map(
      (line, i) =>
        `<text x="72" y="${440 + i * 44}" font-family="${FONT}" font-size="32" fill="${SUBLINE}">${escapeXml(line)}</text>`
    )
    .join('\n  ')}
</svg>`;
}

// The arcs fill the whole width. The rows below the card fall outside it.
const arcs = truchetPath({ cellSize: CELL, seed: SEED, strokeWidth: STROKE, color: LINE }, WIDTH);
const defaultSvg = cardSvg(
  `<path d="${arcs}" fill="none" stroke="${LINE}" stroke-width="${STROKE}" stroke-linecap="round"/>`,
  ['Seamless SVG', 'Pattern Generator']
);

interface PatternSample {
  /** The tile size that shows the pattern well on the card. */
  tileSize: number;
  params: Record<string, string | number | boolean>;
}

// One fixed sample for each pattern. The card shows the pattern with these
// settings, not the settings of a share link.
const PATTERN_SAMPLES: Record<(typeof patternOrder)[number], PatternSample> = {
  grid: {
    tileSize: 192,
    params: { spacing: 48, strokeWidth: 2, color: LINE, showHorizontal: true, showVertical: true },
  },
  dots: {
    tileSize: 192,
    params: { radius: 6, spacing: 48, offsetX: 0, offsetY: 0, color: LINE, stagger: true },
  },
  bricks: {
    tileSize: 192,
    params: { brickWidth: 58, brickHeight: 26, gap: 6, color: LINE, stagger: true },
  },
  stripes: {
    tileSize: 160,
    params: { width: 24, gap: 24, color: LINE, direction: true },
  },
  waves: {
    tileSize: 200,
    params: { amplitude: 20, frequency: 2, phase: 0, color: LINE, layers: 4, strokeWidth: 3 },
  },
  truchet: {
    tileSize: WIDTH,
    params: { cellSize: CELL, seed: SEED, strokeWidth: STROKE, color: LINE },
  },
  confetti: {
    tileSize: 180,
    params: { count: 60, radius: 5, color: LINE, seed: SEED },
  },
  hexagons: {
    tileSize: 192,
    params: { size: 40, strokeWidth: 3, fill: false, color: LINE, gap: 4 },
  },
  noise: {
    // One tile fills the visible side: its seams fall under the panel or
    // outside the card, so the card shows no tile edges.
    tileSize: HEIGHT,
    params: {
      scale: 6,
      octaves: 2,
      threshold: 0.55,
      color1: '#1e3a8a',
      color2: '#3b82f6',
      seed: 42,
    },
  },
};

/** The picture for one pattern, drawn from the app's own pattern code. */
function patternSvg(id: (typeof patternOrder)[number]): string {
  const sample = PATTERN_SAMPLES[id];
  const { width: tileWidth, height: tileHeight } = getPatternTileSize(
    id,
    sample.params,
    sample.tileSize
  );
  const body = generatePatternBody(id, sample.params, sample.tileSize);
  const drawing = `<defs>
    <pattern id="card-tile" width="${tileWidth}" height="${tileHeight}" patternUnits="userSpaceOnUse">
      ${body}
    </pattern>
  </defs>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#card-tile)"/>`;

  return cardSvg(drawing, [patterns[id].name, 'Pattern Generator']);
}

// The home-screen icon is full square: iOS rounds the corners itself.
const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${ICON_SIZE}" height="${ICON_SIZE}" viewBox="0 0 32 32">
  ${appMark(0, 0, 32, 0)}
</svg>`;

async function writePng(folder: string, name: string, svg: string): Promise<void> {
  const target = path.join(folder, name);
  const info = await sharp(Buffer.from(svg))
    .png({ compressionLevel: 9, palette: true })
    .toFile(target);
  console.log(`wrote public/${name}, ${info.width}x${info.height}, ${info.size} bytes`);
}

async function main(): Promise<void> {
  const folder = path.join(process.cwd(), 'public');
  await mkdir(folder, { recursive: true });

  await writePng(folder, 'preview.png', defaultSvg);
  for (const id of patternOrder) {
    await writePng(folder, `preview-${id}.png`, patternSvg(id));
  }
  await writePng(folder, 'apple-touch-icon.png', iconSvg);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
