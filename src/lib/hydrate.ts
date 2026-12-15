import type { AppAction, PatternId } from '../types/pattern';
import type { Settings } from './storage';
import { patterns } from './patterns';
import { parseShareUrl } from './url';

export type HydratePayload = Extract<AppAction, { type: 'HYDRATE' }>['payload'];

/**
 * What the page state takes from the address, on top of the saved settings.
 *
 * A pattern page names its pattern in the path. An old link names it in the
 * query, and the path wins when both are there. A short link may hold only the
 * pattern name; the pattern opens with its own defaults. A link wins over a
 * saved setting.
 */
export function hydratePayload(
  search: string,
  settings: Settings,
  routeId: PatternId | null = null
): HydratePayload {
  const { patternId, params, background, tileSize } = parseShareUrl(new URLSearchParams(search));
  const typed = patternId && patterns[patternId] ? patternId : null;
  const chosen = routeId && patterns[routeId] ? routeId : typed;

  return {
    ...settings,
    ...(chosen ? { patternId: chosen, params } : {}),
    ...(background ? { backgroundColor: background } : {}),
    ...(tileSize ? { tileSize } : {}),
  };
}
