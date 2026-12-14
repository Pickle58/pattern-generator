import test from 'node:test';
import assert from 'node:assert/strict';

import { getDefaultParams } from '../src/lib/patterns';
import { buildGalleryFile, mergeGallery, parseGalleryFile } from '../src/lib/galleryFile';
import type { GalleryItem } from '../src/types/pattern';

const SAVED: GalleryItem = {
  id: 'one',
  patternId: 'dots',
  params: { ...getDefaultParams('dots'), radius: 10 },
  backgroundColor: '#fde68a',
  tileSize: 256,
  thumbnail: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg"/>',
  timestamp: 1700000000000,
  favorite: true,
};

test('the gallery file keeps every pattern', () => {
  const result = parseGalleryFile(buildGalleryFile([SAVED]));

  assert.equal(result.error, undefined);
  assert.equal(result.skipped, 0);
  assert.equal(result.items.length, 1);

  const [item] = result.items;
  assert.equal(item.id, 'one');
  assert.equal(item.patternId, 'dots');
  assert.equal(item.params.radius, 10);
  assert.equal(item.backgroundColor, '#fde68a');
  assert.equal(item.tileSize, 256);
  assert.equal(item.timestamp, 1700000000000);
  assert.equal(item.favorite, true);
  // The picture is rebuilt on import, so the file leaves it out.
  assert.equal('thumbnail' in item, false);
});

test('an unknown pattern is skipped', () => {
  const file = JSON.stringify({
    version: 1,
    items: [
      { ...SAVED, id: 'bad', patternId: 'triangles' },
      { ...SAVED, id: 'good' },
    ],
  });

  const result = parseGalleryFile(file);
  assert.equal(result.items.length, 1);
  assert.equal(result.items[0].id, 'good');
  assert.equal(result.skipped, 1);
});

test('a file that is not JSON is refused', () => {
  const result = parseGalleryFile('not a gallery');

  assert.equal(result.items.length, 0);
  assert.ok(result.error);
});

test('a file from a newer version is refused', () => {
  const result = parseGalleryFile(JSON.stringify({ version: 99, items: [SAVED] }));

  assert.equal(result.items.length, 0);
  assert.match(result.error ?? '', /newer version/);
});

test('a bad setting falls back to the default', () => {
  const file = JSON.stringify({
    version: 1,
    items: [{ ...SAVED, params: { ...SAVED.params, spacing: 99999 } }],
  });

  const result = parseGalleryFile(file);
  assert.equal(result.items.length, 1);
  assert.equal(result.items[0].params.spacing, getDefaultParams('dots').spacing);
});

test('an old entry, or a bad size, gets the default tile size', () => {
  const old = JSON.parse(buildGalleryFile([SAVED]));
  delete old.items[0].tileSize;
  const bad = { ...old, items: [{ ...old.items[0], tileSize: 999 }] };

  assert.equal(parseGalleryFile(JSON.stringify(old)).items[0].tileSize, 128);
  assert.equal(parseGalleryFile(JSON.stringify(bad)).items[0].tileSize, 128);
});

test('the merge keeps one copy of each pattern', () => {
  const other: GalleryItem = { ...SAVED, id: 'two' };
  const { items, added } = mergeGallery([SAVED], [SAVED, other]);

  assert.equal(added, 1);
  assert.deepEqual(
    items.map((item) => item.id),
    ['one', 'two']
  );
});

test('the merge keeps 20 patterns at most', () => {
  const saved = Array.from({ length: 15 }, (_, i) => ({ ...SAVED, id: `saved-${i}` }));
  const incoming = Array.from({ length: 10 }, (_, i) => ({ ...SAVED, id: `new-${i}` }));

  const { items, added } = mergeGallery(saved, incoming);

  assert.equal(items.length, 20);
  assert.equal(added, 5);
  assert.equal(items[0].id, 'saved-0');
  assert.equal(items[19].id, 'new-4');
});
