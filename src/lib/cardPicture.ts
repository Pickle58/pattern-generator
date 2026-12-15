import { generatePatternBody } from './export';
import { getPatternTileSize, patterns } from './patterns';
import { SITE_DESCRIPTION } from './siteText';
import { TRANSPARENT_BACKGROUND, isTransparent, normalizeBackground } from './background';

/** The card size that chat apps ask for. */
export const CARD_WIDTH = 1200;
export const CARD_HEIGHT = 630;

// The flat panel that carries the words. A gradient would make the file big.
const PANEL = 700;
const CARD_BACKGROUND = '#0f172a';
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
 * The app mark at a place and size on a card.
 * It is the same drawing as public/favicon.svg, on a 32 unit grid.
 */
export function appMark(x: number, y: number, size: number, rounded = 6): string {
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

/**
 * The card picture, with one drawing, a headline and a background.
 * A transparent background keeps the navy card colour, so the words stay clear.
 */
export function cardSvg(
  drawing: string,
  headlineLines: string[],
  background: string = TRANSPARENT_BACKGROUND
): string {
  const normalized = normalizeBackground(background);
  const fill = isTransparent(normalized) ? CARD_BACKGROUND : normalized;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${CARD_WIDTH}" height="${CARD_HEIGHT}" viewBox="0 0 ${CARD_WIDTH} ${CARD_HEIGHT}">
  <rect width="${CARD_WIDTH}" height="${CARD_HEIGHT}" fill="${fill}"/>
  ${drawing}
  <rect x="0" y="0" width="${PANEL}" height="${CARD_HEIGHT}" fill="${CARD_BACKGROUND}"/>
  <rect x="${PANEL}" y="0" width="6" height="${CARD_HEIGHT}" fill="${EDGE}"/>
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

/** The picture for one pattern with the settings of a link. */
export function patternCardSvg(
  patternId: string,
  params: Record<string, any>,
  tileSize: number,
  background: string = TRANSPARENT_BACKGROUND
): string {
  const { width: tileWidth, height: tileHeight } = getPatternTileSize(patternId, params, tileSize);
  const body = generatePatternBody(patternId, params, tileSize);
  const drawing = `<defs>
    <pattern id="card-tile" width="${tileWidth}" height="${tileHeight}" patternUnits="userSpaceOnUse">
      ${body}
    </pattern>
  </defs>
  <rect width="${CARD_WIDTH}" height="${CARD_HEIGHT}" fill="url(#card-tile)"/>`;
  const name = patterns[patternId]?.name ?? patternId;

  return cardSvg(drawing, [name, 'Pattern Generator'], background);
}
