import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import {
  PREVIEW_IMAGE_HEIGHT,
  PREVIEW_IMAGE_TYPE,
  PREVIEW_IMAGE_WIDTH,
  patternCardFile,
  patternCardUrl,
  previewImageUrl,
  previewImageVersion,
  readPngSize,
} from '../src/lib/shareCard';
import { getDefaultParams, patternOrder } from '../src/lib/patterns';
import { patternCardSvg } from '../src/lib/cardPicture';
import {
  SITE_DESCRIPTION,
  SITE_TWITTER_PICTURE_ALT,
  SITE_URL,
  pageMetadata,
} from '../src/lib/metadata';
import { APPLE_ICON_SIZE, appleIconUrl, faviconUrl } from '../src/lib/siteIcons';

test('the card picture is a 1200x630 PNG', () => {
  const size = readPngSize();
  assert.deepEqual(size, { width: PREVIEW_IMAGE_WIDTH, height: PREVIEW_IMAGE_HEIGHT });
});

test('the card picture keeps the settings the tags say', () => {
  assert.equal(PREVIEW_IMAGE_WIDTH, 1200);
  assert.equal(PREVIEW_IMAGE_HEIGHT, 630);
});

test('the picture address carries a mark of the picture', () => {
  const url = previewImageUrl(SITE_URL);
  assert.equal(url, `${SITE_URL}preview.png?v=${previewImageVersion()}`);
});

test('a different picture gets a different address', () => {
  const file = path.join(os.tmpdir(), `card-${process.pid}.png`);
  writeFileSync(file, Buffer.from([1, 2, 3]));
  const first = previewImageVersion(file);
  writeFileSync(file, Buffer.from([1, 2, 4]));
  const second = previewImageVersion(file);
  rmSync(file, { force: true });

  assert.notEqual(first, second, 'a new picture must get a new address');
});

test('a file that is not a PNG is refused', () => {
  const file = path.join(os.tmpdir(), `card-bad-${process.pid}.png`);
  writeFileSync(file, 'not a picture');
  assert.throws(() => readPngSize(file), /not a PNG file/);
  rmSync(file, { force: true });
});

test('the page names the picture in both sets of share tags', () => {
  const url = previewImageUrl(SITE_URL);
  // The tags are built by next, so read the shape the page sends.
  const tags = pageMetadata as any;
  const share = tags.openGraph.images[0];

  assert.equal(share.url, url);
  assert.equal(share.width, 1200);
  assert.equal(share.height, 630);
  assert.equal(tags.twitter.images[0].url, url);
  assert.equal(tags.twitter.card, 'summary_large_image');
});

test('the card tags say the picture type, the page language and a Twitter description', () => {
  const tags = pageMetadata as any;
  const share = tags.openGraph.images[0];

  assert.equal(share.type, 'image/png');
  assert.equal(share.type, PREVIEW_IMAGE_TYPE);
  assert.equal(tags.openGraph.locale, 'en_US');
  assert.equal(tags.twitter.images[0].alt, SITE_TWITTER_PICTURE_ALT);
  assert.ok(SITE_TWITTER_PICTURE_ALT.length > 0, 'the Twitter description must not be empty');
  assert.notEqual(
    SITE_TWITTER_PICTURE_ALT,
    share.alt,
    'the Twitter description must be its own words'
  );
});

test('the description is short enough for a small card', () => {
  const tags = pageMetadata as any;

  assert.ok(SITE_DESCRIPTION.length <= 60, `the description is ${SITE_DESCRIPTION.length} characters`);
  assert.equal(tags.description, SITE_DESCRIPTION);
  assert.equal(tags.openGraph.description, SITE_DESCRIPTION);
  assert.equal(tags.twitter.description, SITE_DESCRIPTION);
});

test('the card picture takes its words from the page description', () => {
  const source = readFileSync(
    path.join(process.cwd(), 'src', 'lib', 'cardPicture.ts'),
    'utf8'
  );

  assert.match(source, /SITE_DESCRIPTION/, 'the picture code must use the page description');
  assert.ok(
    !source.includes('Make a pattern and export SVG'),
    'the picture code must not keep words of its own'
  );
});

test('each pattern has its own 1200x630 card picture', () => {
  for (const id of patternOrder) {
    assert.deepEqual(
      readPngSize(patternCardFile(id)),
      { width: PREVIEW_IMAGE_WIDTH, height: PREVIEW_IMAGE_HEIGHT },
      `the ${id} card must be 1200x630`
    );
  }
});

test('each pattern card address carries a mark of its own picture', () => {
  const marks = patternOrder.map((id) => {
    const version = previewImageVersion(patternCardFile(id));
    assert.equal(patternCardUrl(id, SITE_URL), `${SITE_URL}preview-${id}.png?v=${version}`);
    return version;
  });

  assert.equal(
    new Set(marks).size,
    patternOrder.length,
    'each pattern card must be a different picture'
  );
  assert.notEqual(patternCardUrl('waves', SITE_URL), previewImageUrl(SITE_URL));
});

test('the card picture script draws a card for every pattern', () => {
  const script = readFileSync(
    path.join(process.cwd(), 'scripts', 'build-preview-image.ts'),
    'utf8'
  );
  const picture = readFileSync(
    path.join(process.cwd(), 'src', 'lib', 'cardPicture.ts'),
    'utf8'
  );

  assert.match(script, /patternOrder/, 'the script must walk the pattern list');
  assert.match(script, /patternCardSvg/, 'the script must draw each pattern card');
  assert.match(picture, /generatePatternBody/, 'the card must use the app pattern code');
});

test('a share card uses the current colour, tile size and background', () => {
  const params = { ...getDefaultParams('grid'), color: '#fde68a' };
  const svg = patternCardSvg('grid', params, 256, '#111827');

  assert.ok(svg.includes('width="1200" height="630"'), 'the card must keep its size');
  assert.ok(svg.includes('stroke="#fde68a"'), 'the card must use the pattern colour');
  assert.ok(!svg.includes('stroke="#3b82f6"'), 'the card must not use the sample colour');
  assert.ok(svg.includes('width="256" height="256"'), 'the card must use the tile size');
  assert.ok(svg.includes('fill="#111827"'), 'the card must use the background colour');
});

test('a share card with no background keeps the navy card colour', () => {
  const params = { ...getDefaultParams('waves'), color: '#f472b6', amplitude: 30 };
  const svg = patternCardSvg('waves', params, 512, 'transparent');

  assert.ok(svg.includes('stroke="#f472b6"'), 'the card must use the pattern colour');
  assert.ok(svg.includes('width="512" height="512"'), 'the card must use the tile size');
  assert.ok(svg.includes('fill="#0f172a"'), 'a transparent background keeps navy');
  assert.ok(svg.includes('fill-opacity'), 'the card must draw waves');
});

test('the icon links carry the site path, not the root', () => {
  const icons = (pageMetadata as any).icons;

  assert.equal(icons.icon[0].url, faviconUrl(SITE_URL));
  assert.equal(icons.icon[0].url, `${SITE_URL}favicon.svg`);
  assert.equal(icons.icon[0].url, new URL('favicon.svg', SITE_URL).href);
  assert.equal(icons.apple[0].url, appleIconUrl(SITE_URL));
  assert.equal(icons.apple[0].url, `${SITE_URL}apple-touch-icon.png`);
  assert.equal(icons.apple[0].sizes, '180x180');
  assert.equal(icons.apple[0].type, 'image/png');
});

test('the home-screen icon is a 180x180 PNG', () => {
  const file = path.join(process.cwd(), 'public', 'apple-touch-icon.png');

  assert.equal(APPLE_ICON_SIZE, 180);
  assert.deepEqual(readPngSize(file), { width: APPLE_ICON_SIZE, height: APPLE_ICON_SIZE });
});

test('the card picture script draws the app mark and the home-screen icon', () => {
  const source = readFileSync(path.join(process.cwd(), 'scripts', 'build-preview-image.ts'), 'utf8');

  assert.match(source, /appMark\(/, 'the card script must draw the app mark');
  assert.match(source, /apple-touch-icon\.png/, 'the card script must write the home-screen icon');
});

test('layout.tsx sends the tags the card test reads', () => {
  const source = readFileSync(path.join(process.cwd(), 'src', 'app', 'layout.tsx'), 'utf8');

  assert.match(source, /import \{ pageMetadata \} from '@\/lib\/metadata'/, 'the layout must import the tags');
  assert.match(source, /export const metadata: Metadata = pageMetadata/, 'the layout must send the tags');
});
