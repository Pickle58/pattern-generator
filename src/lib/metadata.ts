import type { Metadata } from 'next';
import {
  PREVIEW_IMAGE_HEIGHT,
  PREVIEW_IMAGE_TYPE,
  PREVIEW_IMAGE_WIDTH,
  previewImageUrl,
} from './shareCard';

/** The site's public address. Share tags need full addresses. */
export const SITE_URL = 'https://pickle58.github.io/pattern-generator/';
export const SITE_TITLE = 'Seamless SVG Pattern Generator';
// Short on purpose: a chat app cuts a long description in its small card.
export const SITE_DESCRIPTION = 'Make a seamless pattern and export it as SVG or CSS.';

/** The page language, as the share tags write it: language and country. */
export const SITE_LOCALE = 'en_US';

/** A description of the picture for the share tags. */
export const SITE_PICTURE_ALT =
  'The headline Seamless SVG Pattern Generator over a seamless pattern of blue arcs on navy';

/** The Twitter tags carry their own description, so screen readers hear it. */
export const SITE_TWITTER_PICTURE_ALT =
  'A seamless pattern of blue arcs on navy, with the words Seamless SVG Pattern Generator';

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
    locale: SITE_LOCALE,
    url: SITE_URL,
    siteName: SITE_TITLE,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: picture,
        type: PREVIEW_IMAGE_TYPE,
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
    images: [
      {
        url: picture,
        alt: SITE_TWITTER_PICTURE_ALT,
      },
    ],
  },
};
