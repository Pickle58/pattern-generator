/**
 * Draw `public/preview.png`, the picture a chat app shows for a share link.
 *
 * The arcs come from the app's own Truchet code, so the card matches the
 * pattern in the tool. Run `npm run build:preview` after a change here, and
 * commit the new picture with it.
 */
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { truchetPath } from '../src/lib/patterns/truchet';

// The card size that chat apps ask for.
const WIDTH = 1200;
const HEIGHT = 630;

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

// The arcs fill the whole width. The rows below the card fall outside it.
const arcs = truchetPath({ cellSize: CELL, seed: SEED, strokeWidth: STROKE, color: LINE }, WIDTH);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <rect width="${WIDTH}" height="${HEIGHT}" fill="${BACKGROUND}"/>
  <path d="${arcs}" fill="none" stroke="${LINE}" stroke-width="${STROKE}" stroke-linecap="round"/>
  <rect x="0" y="0" width="${PANEL}" height="${HEIGHT}" fill="${BACKGROUND}"/>
  <rect x="${PANEL}" y="0" width="6" height="${HEIGHT}" fill="${EDGE}"/>
  <text x="72" y="250" font-family="${FONT}" font-size="72" font-weight="bold" fill="${HEADLINE}">Seamless SVG</text>
  <text x="72" y="336" font-family="${FONT}" font-size="72" font-weight="bold" fill="${HEADLINE}">Pattern Generator</text>
  <text x="72" y="440" font-family="${FONT}" font-size="32" fill="${SUBLINE}">Make a pattern and export SVG or CSS.</text>
</svg>`;

async function main(): Promise<void> {
  const target = path.join(process.cwd(), 'public', 'preview.png');
  await mkdir(path.dirname(target), { recursive: true });

  const info = await sharp(Buffer.from(svg))
    .png({ compressionLevel: 9, palette: true })
    .toFile(target);

  console.log(`wrote public/preview.png, ${info.width}x${info.height}, ${info.size} bytes`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
