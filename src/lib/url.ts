import { PatternId, ParamValues } from '../types/pattern';
import { basePath } from './basePath';
import { patternPath } from './patternPages';
import {
  TRANSPARENT_BACKGROUND,
  isTransparent,
  normalizeBackground,
  readBackgroundParam,
} from './background';
import { DEFAULT_TILE_SIZE, readTileSize } from './tileSize';
import { getDefaultParams } from './patterns';

export function encodeParams(params: ParamValues): string {
  try {
    const json = JSON.stringify(params);
    const base64 = btoa(json);
    return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
  } catch {
    return '';
  }
}

export function decodeParams(encoded: string): ParamValues | null {
  try {
    const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const json = atob(padded);
    return JSON.parse(json);
  } catch {
    return null;
  }
}

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

/**
 * The settings that differ from the pattern's own defaults.
 *
 * A setting left at its default costs nothing in the link, and the reader
 * fills it in from the same defaults.
 */
export function changedParams(patternId: PatternId, params: ParamValues): ParamValues {
  const defaults = getDefaultParams(patternId) as ParamValues;
  const changed: ParamValues = {};

  for (const key of Object.keys(params)) {
    if (key in defaults && same(params[key], defaults[key])) continue;
    changed[key] = params[key];
  }

  return changed;
}

/**
 * The query string that holds the settings of a pattern, for its pattern page.
 * The pattern name lives in the page path, so it stays out of the query.
 */
export function shareSearch(
  patternId: PatternId,
  params: ParamValues,
  background: string = TRANSPARENT_BACKGROUND,
  tileSize: number = DEFAULT_TILE_SIZE
): string {
  const search = new URLSearchParams();

  // Only the settings that change, so the link stays short.
  const changed = changedParams(patternId, params);
  if (Object.keys(changed).length > 0) search.set('p', encodeParams(changed));

  // The default size is left out too.
  if (tileSize !== DEFAULT_TILE_SIZE) search.set('t', String(tileSize));

  // Transparent is the same as no colour, so the link stays short.
  if (!isTransparent(background)) search.set('bg', normalizeBackground(background));
  const query = search.toString();
  return query ? `?${query}` : '';
}

/** The share settings in an address, with no pattern name or other fields. */
export function keptShareSearch(search: string): string {
  const params = new URLSearchParams(search);
  const kept = new URLSearchParams();

  for (const key of ['p', 't', 'bg']) {
    const value = params.get(key);
    if (value !== null) kept.set(key, value);
  }

  const query = kept.toString();
  return query ? `?${query}` : '';
}

/** The page address of a pattern, with its settings in the query. */
export function patternAddress(
  patternId: PatternId,
  params: ParamValues,
  background: string = TRANSPARENT_BACKGROUND,
  tileSize: number = DEFAULT_TILE_SIZE,
  path: string = basePath
): string {
  return `${patternPath(patternId, path)}${shareSearch(patternId, params, background, tileSize)}`;
}

/**
 * The link to copy: the site origin, then the pattern page, then its settings.
 * The pattern page carries the pattern name, so a share link shows its card.
 */
export function shareLink(
  href: string,
  patternId: PatternId,
  search: string,
  path: string = basePath
): string {
  const origin = new URL(href).origin;
  return `${origin}${patternPath(patternId, path)}${search}`;
}

export function parseShareUrl(searchParams: URLSearchParams): {
  patternId: PatternId | null;
  params: ParamValues | null;
  background: string | null;
  tileSize: number | null;
} {
  const type = searchParams.get('type') as PatternId | null;
  const encoded = searchParams.get('p');
  const params = encoded ? decodeParams(encoded) : null;
  const background = readBackgroundParam(searchParams.get('bg'));
  const tileSize = readTileSize(searchParams.get('t'));
  return { patternId: type, params, background, tileSize };
}

export function updateUrl(
  patternId: PatternId,
  params: ParamValues,
  background: string = TRANSPARENT_BACKGROUND,
  tileSize: number = DEFAULT_TILE_SIZE,
  path: string = basePath
): void {
  if (typeof window === 'undefined') return;
  window.history.replaceState(
    {},
    '',
    patternAddress(patternId, params, background, tileSize, path)
  );
}
