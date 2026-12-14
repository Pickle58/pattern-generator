import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import {
  PREVIEW_IMAGE_HEIGHT,
  PREVIEW_IMAGE_WIDTH,
  previewImageUrl,
  previewImageVersion,
  readPngSize,
} from '../src/lib/shareCard';
import { SITE_URL, pageMetadata } from '../src/lib/metadata';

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
  assert.equal(tags.twitter.images[0], url);
  assert.equal(tags.twitter.card, 'summary_large_image');
});

test('layout.tsx sends the tags the card test reads', () => {
  const source = readFileSync(path.join(process.cwd(), 'src', 'app', 'layout.tsx'), 'utf8');

  assert.match(source, /import \{ pageMetadata \} from '@\/lib\/metadata'/, 'the layout must import the tags');
  assert.match(source, /export const metadata: Metadata = pageMetadata/, 'the layout must send the tags');
});
