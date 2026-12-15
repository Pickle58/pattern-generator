import type { AppAction } from '../types/pattern';
import type { Settings } from './storage';
import { parseShareUrl } from './url';

export type HydratePayload = Extract<AppAction, { type: 'HYDRATE' }>['payload'];

/**
 * What the page state takes from the address, on top of the saved settings.
 *
 * A short link may hold only the pattern name. The name alone counts, and the
 * pattern opens with its own defaults. A link wins over a saved setting.
 */
export function hydratePayload(search: string, settings: Settings): HydratePayload {
  const { patternId, params, background, tileSize } = parseShareUrl(new URLSearchParams(search));

  return {
    ...settings,
    ...(patternId ? { patternId, params } : {}),
    ...(background ? { backgroundColor: background } : {}),
    ...(tileSize ? { tileSize } : {}),
  };
}
