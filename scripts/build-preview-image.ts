/**
 * Draw `public/preview.png`, the picture a chat app shows for a share link.
 *
 * The arcs come from the app's own Truchet code, so the card matches the
 * pattern in the tool. The subline is the page description, so the picture and
 * the share tags always say the same words. Run `npm run build:preview` after a
 * change here, and commit the new picture with it.
 */
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { truchetPath } from '../src/lib/patterns/truchet';
import { SITE_DESCRIPTION } from '../src/lib/siteText';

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

const SHORT_ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;' };
const escapeXml = (text: string): string => text.replace(/[&<>]/g, (c) => SHORT_ESCAPES[c]);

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
