/** The small icon the browser tab shows. */
export const FAVICON = 'favicon.svg';
export const FAVICON_TYPE = 'image/svg+xml';

/** The home-screen icon on an iPhone or iPad. */
export const APPLE_ICON = 'apple-touch-icon.png';
export const APPLE_ICON_TYPE = 'image/png';
export const APPLE_ICON_SIZE = 180;

/** The tab icon address, on the site path like the card picture. */
export function faviconUrl(base: string): string {
  return `${base}${FAVICON}`;
}

/** The home-screen icon address, on the site path like the card picture. */
export function appleIconUrl(base: string): string {
  return `${base}${APPLE_ICON}`;
}
