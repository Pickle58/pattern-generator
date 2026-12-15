import type { Metadata } from 'next';
import {
  PREVIEW_IMAGE_HEIGHT,
  PREVIEW_IMAGE_TYPE,
  PREVIEW_IMAGE_WIDTH,
  previewImageUrl,
} from './shareCard';
import {
  SITE_DESCRIPTION,
  SITE_LOCALE,
  SITE_PICTURE_ALT,
  SITE_TITLE,
  SITE_TWITTER_PICTURE_ALT,
  SITE_URL,
} from './siteText';

// The words live in siteText, so the card picture can use them too.
export {
  SITE_DESCRIPTION,
  SITE_LOCALE,
  SITE_PICTURE_ALT,
  SITE_TITLE,
  SITE_TWITTER_PICTURE_ALT,
  SITE_URL,
};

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
