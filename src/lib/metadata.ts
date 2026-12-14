import type { Metadata } from 'next';
import { PREVIEW_IMAGE_HEIGHT, PREVIEW_IMAGE_WIDTH, previewImageUrl } from './shareCard';

/** The site's public address. Share tags need full addresses. */
export const SITE_URL = 'https://pickle58.github.io/pattern-generator/';
export const SITE_TITLE = 'Seamless SVG Pattern Generator';
export const SITE_DESCRIPTION =
  'Create seamless SVG patterns for backgrounds and textures. Export an optimized SVG or a CSS background.';
export const SITE_PICTURE_ALT =
  'The headline Seamless SVG Pattern Generator over a seamless pattern of blue arcs on navy';

// The address carries a mark of the picture, so a new card cannot hide behind
// a chat app cache. Raise nothing by hand: replace the picture and rebuild.
const picture = previewImageUrl(SITE_URL);

/** The tags of the page, including the card a share link shows. */
export const pageMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  icons: {
    icon: '/favicon.svg',
    apple: '/favicon.svg',
  },
  openGraph: {
    type: 'website',
    url: SITE_URL,
    siteName: SITE_TITLE,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: picture,
        width: PREVIEW_IMAGE_WIDTH,
        height: PREVIEW_IMAGE_HEIGHT,
        alt: SITE_PICTURE_ALT,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [picture],
  },
};
