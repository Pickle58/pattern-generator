import type { Metadata } from 'next';

/** The share tags that a live page must carry. */
export interface LiveExpectation {
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  ogUrl: string;
  ogType: string;
  ogLocale: string;
  ogSiteName: string;
  ogImage: string;
  ogImageType: string;
  ogImageWidth: string;
  ogImageHeight: string;
  ogImageAlt: string;
  twitterCard: string;
  twitterTitle: string;
  twitterDescription: string;
  twitterImage: string;
  twitterImageAlt: string;
}

/** The title and meta tags read from a live page. */
export interface LiveTags {
  title: string;
  meta: Record<string, string>;
}

/** The tags this build sends, as plain strings to compare with a live page. */
export function liveExpectation(metadata: Metadata): LiveExpectation {
  const tags = metadata as any;
  const image = tags.openGraph?.images?.[0] ?? {};
  const twitterImage = tags.twitter?.images?.[0] ?? {};

  return {
    title: String(tags.title ?? ''),
    description: String(tags.description ?? ''),
    ogTitle: String(tags.openGraph?.title ?? ''),
    ogDescription: String(tags.openGraph?.description ?? ''),
    ogUrl: String(tags.openGraph?.url ?? ''),
    ogType: String(tags.openGraph?.type ?? ''),
    ogLocale: String(tags.openGraph?.locale ?? ''),
    ogSiteName: String(tags.openGraph?.siteName ?? ''),
    ogImage: String(image.url ?? ''),
    ogImageType: String(image.type ?? ''),
    ogImageWidth: String(image.width ?? ''),
    ogImageHeight: String(image.height ?? ''),
    ogImageAlt: String(image.alt ?? ''),
    twitterCard: String(tags.twitter?.card ?? ''),
    twitterTitle: String(tags.twitter?.title ?? ''),
    twitterDescription: String(tags.twitter?.description ?? ''),
    twitterImage: String(twitterImage.url ?? ''),
    twitterImageAlt: String(twitterImage.alt ?? ''),
  };
}

const ENTITIES: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#x27;': "'",
  '&#39;': "'",
};

function decode(text: string): string {
  return text.replace(/&(amp|lt|gt|quot|#x27|#39);/g, (match) => ENTITIES[match] ?? match);
}

/** Read the attributes of one tag, such as property="og:title". */
function tagAttributes(tag: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const pattern = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*"([^"]*)"/g;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(tag))) {
    attrs[match[1]] = decode(match[2]);
  }
  return attrs;
}

/** Read the page title and each meta tag by its property or name. */
export function readLiveTags(html: string): LiveTags {
  const titleMatch = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  const meta: Record<string, string> = {};

  for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) {
    const attrs = tagAttributes(tag);
    const key = attrs.property ?? attrs.name;
    if (key && 'content' in attrs) meta[key] = attrs.content;
  }

  return { title: titleMatch ? decode(titleMatch[1].trim()) : '', meta };
}

/** Each way a live page differs from the tags this build sends. */
export function livePageMismatches(html: string, expected: LiveExpectation): string[] {
  const live = readLiveTags(html);
  const problems: string[] = [];

  const check = (label: string, actual: string | undefined, wanted: string) => {
    if (actual !== wanted) {
      problems.push(`${label}: expected "${wanted}", got "${actual ?? '(missing)'}"`);
    }
  };

  check('title', live.title, expected.title);
  check('description', live.meta.description, expected.description);
  check('og:title', live.meta['og:title'], expected.ogTitle);
  check('og:description', live.meta['og:description'], expected.ogDescription);
  check('og:url', live.meta['og:url'], expected.ogUrl);
  check('og:type', live.meta['og:type'], expected.ogType);
  check('og:locale', live.meta['og:locale'], expected.ogLocale);
  check('og:site_name', live.meta['og:site_name'], expected.ogSiteName);
  check('og:image', live.meta['og:image'], expected.ogImage);
  check('og:image:type', live.meta['og:image:type'], expected.ogImageType);
  check('og:image:width', live.meta['og:image:width'], expected.ogImageWidth);
  check('og:image:height', live.meta['og:image:height'], expected.ogImageHeight);
  check('og:image:alt', live.meta['og:image:alt'], expected.ogImageAlt);
  check('twitter:card', live.meta['twitter:card'], expected.twitterCard);
  check('twitter:title', live.meta['twitter:title'], expected.twitterTitle);
  check('twitter:description', live.meta['twitter:description'], expected.twitterDescription);
  check('twitter:image', live.meta['twitter:image'], expected.twitterImage);
  check('twitter:image:alt', live.meta['twitter:image:alt'], expected.twitterImageAlt);

  return problems;
}
