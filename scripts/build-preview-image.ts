/**
 * Draw `public/preview.png`, the picture a chat app shows for a share link,
 * and `public/apple-touch-icon.png`, the home-screen icon on an iPhone.
 *
 * The arcs come from the app's own Truchet code, so the card matches the
 * pattern in the tool. The subline is the page description, so the picture and
 * the share tags always say the same words. The app mark matches the tab icon.
 * Run `npm run build:preview` after a change here, and commit the new files
 * with it.
 */
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { truchetPath } from '../src/lib/patterns/truchet';
import { SITE_DESCRIPTION } from '../src/lib/siteText';

// The card size that chat apps ask for.
const WIDTH = 1200;
const HEIGHT = 630;

// The home-screen icon size that iOS asks for.
const ICON_SIZE = 180;

// The sample pattern.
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

// The headline stays on two lines, as it was drawn from the start.
const HEADLINE_LINES = ['Seamless SVG', 'Pattern Generator'];
const sublines = wrap(SITE_DESCRIPTION);

// The arcs fill the whole width. The rows below the card fall outside it.
const arcs = truchetPath({ cellSize: CELL, seed: SEED, strokeWidth: STROKE, color: LINE }, WIDTH);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <rect width="${WIDTH}" height="${HEIGHT}" fill="${BACKGROUND}"/>
  <path d="${arcs}" fill="none" stroke="${LINE}" stroke-width="${STROKE}" stroke-linecap="round"/>
  <rect x="0" y="0" width="${PANEL}" height="${HEIGHT}" fill="${BACKGROUND}"/>
  <rect x="${PANEL}" y="0" width="6" height="${HEIGHT}" fill="${EDGE}"/>
  ${appMark(MARK_X, MARK_Y, MARK_SIZE)}
  ${HEADLINE_LINES.map(
    (line, i) =>
      `<text x="72" y="${250 + i * 86}" font-family="${FONT}" font-size="72" font-weight="bold" fill="${HEADLINE}">${escapeXml(line)}</text>`
  ).join('\n  ')}
  ${sublines
    .map(
      (line, i) =>
        `<text x="72" y="${440 + i * 44}" font-family="${FONT}" font-size="32" fill="${SUBLINE}">${escapeXml(line)}</text>`
    )
    .join('\n  ')}
</svg>`;

// The home-screen icon is full square: iOS rounds the corners itself.
const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${ICON_SIZE}" height="${ICON_SIZE}" viewBox="0 0 32 32">
  ${appMark(0, 0, 32, 0)}
</svg>`;

async function main(): Promise<void> {
  const folder = path.join(process.cwd(), 'public');
  await mkdir(folder, { recursive: true });

  const cardTarget = path.join(folder, 'preview.png');
  const card = await sharp(Buffer.from(svg))
    .png({ compressionLevel: 9, palette: true })
    .toFile(cardTarget);
  console.log(`wrote public/preview.png, ${card.width}x${card.height}, ${card.size} bytes`);

  const iconTarget = path.join(folder, 'apple-touch-icon.png');
  const icon = await sharp(Buffer.from(iconSvg))
    .png({ compressionLevel: 9, palette: true })
    .toFile(iconTarget);
  console.log(
    `wrote public/apple-touch-icon.png, ${icon.width}x${icon.height}, ${icon.size} bytes`
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
