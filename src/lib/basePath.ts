/**
 * The path the app is served from.
 *
 * GitHub Pages serves a project site from /<repo>, so the build takes a base
 * path. A value without a leading slash gets one, as in next.config.js.
 */
export function normalizeBasePath(raw: string): string {
  return raw && !raw.startsWith('/') ? `/${raw}` : raw;
}

export const basePath = normalizeBasePath(process.env.NEXT_PUBLIC_BASE_PATH || '');

/** The keys a share link carries. */
const SHARE_KEYS = ['type', 'p', 't', 'bg'] as const;

/**
 * The address of the tool, for a page that has none.
 *
 * A share link that lost its path still carries its settings, so a visitor who
 * lands on the wrong page can open the pattern they asked for.
 */
export function toolAddress(search = '', path: string = basePath): string {
  const params = new URLSearchParams(search);
  const kept = new URLSearchParams();

  for (const key of SHARE_KEYS) {
    const value = params.get(key);
    if (value !== null) kept.set(key, value);
  }

  const query = kept.toString();
  return `${path}/` + (query ? `?${query}` : '');
}
