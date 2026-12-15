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
import {
  APPLE_ICON_SIZE,
  APPLE_ICON_TYPE,
  FAVICON_TYPE,
  appleIconUrl,
  faviconUrl,
} from './siteIcons';
import { getPattern } from './patterns';
import {
  patternDescription,
  patternPageUrl,
  patternPictureAlt,
  patternTitle,
  patternTwitterAlt,
} from './patternPages';
import { patternCardUrl } from './shareCard';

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

// The icons sit on the site path, as the picture does. A root path gives a 404
// on GitHub Pages, because the app lives under /pattern-generator/.
const favicon = faviconUrl(SITE_URL);
const appleIcon = appleIconUrl(SITE_URL);

/** The tags of the page, including the card a share link shows. */
export const pageMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  icons: {
    icon: [{ url: favicon, type: FAVICON_TYPE }],
    apple: [{ url: appleIcon, sizes: `${APPLE_ICON_SIZE}x${APPLE_ICON_SIZE}`, type: APPLE_ICON_TYPE }],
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

/** The tags of one pattern page, with its own words and its own card picture. */
export function patternPageMetadata(patternId: string): Metadata {
  if (!getPattern(patternId)) return pageMetadata;

  const title = patternTitle(patternId);
  const description = patternDescription(patternId);
  const url = patternPageUrl(patternId, SITE_URL);
  const card = patternCardUrl(patternId, SITE_URL);

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    icons: pageMetadata.icons,
    openGraph: {
      type: 'website',
      locale: SITE_LOCALE,
      url,
      siteName: SITE_TITLE,
      title,
      description,
      images: [
        {
          url: card,
          type: PREVIEW_IMAGE_TYPE,
          width: PREVIEW_IMAGE_WIDTH,
          height: PREVIEW_IMAGE_HEIGHT,
          alt: patternPictureAlt(patternId),
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [
        {
          url: card,
          alt: patternTwitterAlt(patternId),
        },
      ],
    },
  };
}
