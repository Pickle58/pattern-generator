import { PatternId, ParamValues } from '../types/pattern';
import {
  TRANSPARENT_BACKGROUND,
  isTransparent,
  normalizeBackground,
  readBackgroundParam,
} from './background';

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

/** The query string that holds a pattern, its params and its background. */
export function shareSearch(
  patternId: PatternId,
  params: ParamValues,
  background: string = TRANSPARENT_BACKGROUND
): string {
  const search = new URLSearchParams();
  search.set('type', patternId);
  search.set('p', encodeParams(params));
  // Transparent is the same as no colour, so the link stays short.
  if (!isTransparent(background)) search.set('bg', normalizeBackground(background));
  return `?${search.toString()}`;
}

export function parseShareUrl(searchParams: URLSearchParams): {
  patternId: PatternId | null;
  params: ParamValues | null;
  background: string | null;
} {
  const type = searchParams.get('type') as PatternId | null;
  const encoded = searchParams.get('p');
  const params = encoded ? decodeParams(encoded) : null;
  const background = readBackgroundParam(searchParams.get('bg'));
  return { patternId: type, params, background };
}

export function updateUrl(
  patternId: PatternId,
  params: ParamValues,
  background: string = TRANSPARENT_BACKGROUND
): void {
  if (typeof window === 'undefined') return;
  // A query string alone keeps the current path.
  window.history.replaceState({}, '', shareSearch(patternId, params, background));
}
