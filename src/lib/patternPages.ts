import { patterns } from './patterns';
import { SITE_TITLE } from './siteText';
import type { PatternId } from '../types/pattern';

/** The page path for one pattern, under the site path. */
export function patternPath(patternId: string, base = ''): string {
  return `${base}/pattern/${patternId}/`;
}

/** The full address of one pattern page. */
export function patternPageUrl(patternId: string, siteUrl: string): string {
  return `${siteUrl}pattern/${patternId}/`;
}

/** The pattern name used on its page, its card picture and its tags. */
export function patternName(patternId: string): string {
  return patterns[patternId]?.name ?? patternId;
}

/** The browser title of one pattern page. */
export function patternTitle(patternId: string): string {
  return `${patternName(patternId)} Pattern - ${SITE_TITLE}`;
}

/** The short description of one pattern page. It fits a small share card. */
export function patternDescription(patternId: string): string {
  return `Make a seamless ${patternName(patternId)} pattern and export SVG or CSS.`;
}

/** The picture description for the Open Graph tags. */
export function patternPictureAlt(patternId: string): string {
  const name = patternName(patternId);
  return `The words ${name} Pattern Generator over a seamless ${name} pattern on navy`;
}

/** The picture description for the Twitter tags. */
export function patternTwitterAlt(patternId: string): string {
  const name = patternName(patternId);
  return `A seamless ${name} pattern on navy, with the words ${name} Pattern Generator`;
}

/** The pattern name in a page address, when the address is a pattern page. */
export function routePattern(pathname: string, base = ''): PatternId | null {
  const prefix = `${base}/pattern/`;
  if (!pathname.startsWith(prefix)) return null;

  const rest = pathname.slice(prefix.length).replace(/\/+$/, '');
  if (!rest || rest.includes('/')) return null;
  return patterns[rest] ? (rest as PatternId) : null;
}
