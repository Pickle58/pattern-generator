import test from 'node:test';
import assert from 'node:assert/strict';

import { patternOrder } from '../src/lib/patterns';
import { pageMetadata, patternPageMetadata } from '../src/lib/metadata';
import { patternCardUrl, previewImageUrl } from '../src/lib/shareCard';
import { liveExpectation, livePageMismatches, readLiveTags } from '../src/lib/liveCheck';
import { SITE_URL } from '../src/lib/siteText';

/** Build page HTML the way Next writes the tags of a page. */
function pageHtml(metadata: any): string {
  const image = metadata.openGraph.images[0];
  const twitterImage = metadata.twitter.images[0];
  return `<html><head>
    <title>${metadata.title}</title>
    <meta name="description" content="${metadata.description}"/>
    <meta property="og:title" content="${metadata.openGraph.title}"/>
    <meta property="og:description" content="${metadata.openGraph.description}"/>
    <meta property="og:url" content="${metadata.openGraph.url}"/>
    <meta property="og:type" content="${metadata.openGraph.type}"/>
    <meta property="og:locale" content="${metadata.openGraph.locale}"/>
    <meta property="og:site_name" content="${metadata.openGraph.siteName}"/>
    <meta property="og:image" content="${image.url}"/>
    <meta property="og:image:type" content="${image.type}"/>
    <meta property="og:image:width" content="${image.width}"/>
    <meta property="og:image:height" content="${image.height}"/>
    <meta property="og:image:alt" content="${image.alt}"/>
    <meta name="twitter:card" content="${metadata.twitter.card}"/>
    <meta name="twitter:title" content="${metadata.twitter.title}"/>
    <meta name="twitter:description" content="${metadata.twitter.description}"/>
    <meta name="twitter:image" content="${twitterImage.url}"/>
    <meta name="twitter:image:alt" content="${twitterImage.alt}"/>
  </head></html>`;
}

test('the expected live tags hold the title and share tags of a pattern page', () => {
  const expected = liveExpectation(patternPageMetadata('waves'));
  const picture = patternCardUrl('waves', SITE_URL);

  assert.equal(expected.title, 'Waves Pattern - Seamless SVG Pattern Generator');
  assert.equal(expected.description, 'Make a seamless Waves pattern and export SVG or CSS.');
  assert.equal(expected.ogUrl, `${SITE_URL}pattern/waves/`);
  assert.equal(expected.ogImage, picture);
  assert.equal(expected.twitterImage, picture);
  assert.notEqual(expected.ogImage, previewImageUrl(SITE_URL));
  assert.equal(expected.ogImageWidth, '1200');
  assert.equal(expected.ogImageHeight, '630');
});

test('live tags are read from a page in either attribute order', () => {
  const html = `<title>Waves Pattern</title>
    <meta property="og:title" content="Waves &amp; more"/>
    <meta content="https://example.test/preview-waves.png?v=abc" property="og:image"/>
    <meta name="twitter:card" content="summary_large_image"/>`;
  const tags = readLiveTags(html);

  assert.equal(tags.title, 'Waves Pattern');
  assert.equal(tags.meta['og:title'], 'Waves & more');
  assert.equal(tags.meta['og:image'], 'https://example.test/preview-waves.png?v=abc');
  assert.equal(tags.meta['twitter:card'], 'summary_large_image');
});

test('a matching pattern page has no mismatches', () => {
  for (const id of patternOrder) {
    const metadata = patternPageMetadata(id) as any;
    const problems = livePageMismatches(pageHtml(metadata), liveExpectation(metadata));

    assert.deepEqual(problems, [], `the ${id} page must match its tags`);
  }
});

test('a matching root page has no mismatches', () => {
  const metadata = pageMetadata as any;
  const problems = livePageMismatches(pageHtml(metadata), liveExpectation(metadata));

  assert.deepEqual(problems, []);
});

test('a wrong title, tag or card picture mark is caught', () => {
  const metadata = patternPageMetadata('waves') as any;
  const expected = liveExpectation(metadata);
  const oldPicture = `preview-waves.png?v=${expected.ogImage.split('?v=')[1]}`;
  const html = pageHtml(metadata)
    .replace('<title>Waves Pattern - Seamless SVG Pattern Generator</title>', '<title>Old</title>')
    .split(oldPicture)
    .join('preview-waves.png?v=oldcardmark');

  const problems = livePageMismatches(html, expected);
  const text = problems.join('\n');

  assert.ok(text.includes('title:'), 'a wrong title must be reported');
  assert.ok(text.includes('og:image:'), 'a wrong card picture mark must be reported');
  assert.ok(text.includes('twitter:image:'), 'a wrong Twitter card picture must be reported');
});

test('a missing share tag is caught', () => {
  const metadata = patternPageMetadata('grid') as any;
  const expected = liveExpectation(metadata);
  const html = pageHtml(metadata).replace(/<meta property="og:title"[^>]*>/, '');

  const problems = livePageMismatches(html, expected);

  assert.ok(problems.some((problem) => problem.startsWith('og:title:')));
});
